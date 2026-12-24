"""Uji JELAJAH dengan Playwright (Chromium).

Jalankan dari akar proyek:  python3 tests/test_app.py
Server statis dijalankan otomatis pada port acak.
"""
import functools
import http.server
import json
import os
import socketserver
import tempfile
import threading
import unittest

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def start_server():
    handler = functools.partial(QuietHandler, directory=ROOT)
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


class Base(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.httpd = start_server()
        cls.url = f"http://127.0.0.1:{cls.httpd.server_address[1]}/index.html"
        cls.pw = sync_playwright().start()
        cls.browser = cls.pw.chromium.launch()

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.pw.stop()
        cls.httpd.shutdown()
        cls.httpd.server_close()

    def new_page(self):
        ctx = self.browser.new_context(accept_downloads=True)
        page = ctx.new_page()
        self.errors = []
        page.on("pageerror", lambda e: self.errors.append(str(e)))
        page.on("console", lambda m: m.type == "error" and self.errors.append(m.text))
        page.on("dialog", lambda d: d.accept())
        page.goto(self.url)
        return ctx, page


class CoreLogic(Base):
    def test_matching_and_data(self):
        ctx, page = self.new_page()
        r = page.evaluate(
            """() => {
          const C = window.Core;
          const items = [{id:'a', key:'1'}, {id:'b', key:'hak'}, {id:'c', key:'3'}];
          const keysOk = (list, opts) => list.every(it => opts.some(o => o.value === String(it.key)));
          return {
            partial: C.scoreMatching(items, {a: 1, b: 'kewajiban'}),
            full: C.scoreMatching(items, {a: '1', b: 'hak', c: '3'}),
            empty: C.scoreMatching([], {}),
            missionsValid: DATA.MISSIONS.every(m => keysOk(m.matching.items, m.matching.options)),
            invValid: DATA.INVESTIGATIONS.every(i => keysOk(i.klasifikasi, DATA.HAK_KEWAJIBAN)
              && i.rumusanOpsi.filter(o => o.kategori === 'baik').length === 1),
            missionLinks: DATA.MISSIONS.every(m => DATA.INVESTIGATIONS.some(i => i.id === m.inquiry)),
            quizValid: DATA.QUIZ.every(q => q.answer >= 0 && q.answer < q.opsi.length),
            weights: Object.values(DATA.FINAL_WEIGHTS).reduce((a, b) => a + b, 0),
            final: C.finalScore({disc: 100, inq: 75, kuis: 100}, DATA.FINAL_WEIGHTS),
            appId: C.APP_ID,
          };
        }"""
        )
        p = r["partial"]
        self.assertEqual((p["correct"], p["answered"], p["complete"], p["allCorrect"]), (1, 2, False, False))
        self.assertIsNone(p["detail"][2]["chosen"])
        self.assertTrue(r["full"]["allCorrect"])
        self.assertEqual(r["full"]["score"], 100)
        self.assertFalse(r["empty"]["allCorrect"])
        self.assertTrue(r["missionsValid"])
        self.assertTrue(r["invValid"])
        self.assertTrue(r["missionLinks"])
        self.assertTrue(r["quizValid"])
        self.assertAlmostEqual(r["weights"], 1.0)
        self.assertEqual(r["final"], 90)
        self.assertEqual(r["appId"], "jelajah-pancasila")
        self.assertEqual(self.errors, [])
        ctx.close()


class EndToEnd(Base):
    def submit(self, page, handler):
        page.click(f"form[data-handler='{handler}'] button[type='submit']")

    def test_full_flow(self):
        ctx, page = self.new_page()
        tmp = tempfile.mkdtemp()

        # Identitas (dengan upaya XSS untuk memastikan escape)
        page.fill("input[name='nama']", "Tika <img src=x onerror=alert(1)>")
        page.fill("input[name='nim']", "2201002")
        self.submit(page, "profile")
        self.assertIn("Selamat datang", page.inner_text("#app"))
        self.assertEqual(page.locator("#app img").count(), 0)

        # ---- Discovery: rahasia Garuda ----
        page.goto(self.url + "#/penemuan/rahasia-garuda")
        self.assertTrue(page.locator(".stepper button[data-stage='2']").is_disabled())
        page.fill("textarea[name='pengamatan']", "Garuda punya banyak bulu")
        self.submit(page, "disc1")
        self.assertNotIn("Tersimpan", page.inner_text("#app"))  # ditolak: < 5 kata
        page.fill("textarea[name='pengamatan']", "Garuda memiliki banyak bulu di sayap ekor dan leher")
        self.submit(page, "disc1")
        page.click("button[data-action='disc-stage'][data-stage='2']:not(.stepper button)")

        dugaan = "Jumlah bulu Garuda mungkin menunjukkan jumlah pulau atau tanggal penting di Indonesia"
        page.fill("textarea[name='pertanyaan']", "Mengapa bulunya 17?\nApa arti pita itu?")
        page.fill("textarea[name='dugaan']", dugaan)
        self.submit(page, "disc2")
        self.assertIn("Tahap 3 dari 6", page.inner_text("#app"))

        self.assertTrue(page.locator("form[data-handler='disc3'] button[type='submit']").is_disabled())
        for c in ["c1", "c2", "c3", "c4", "c5", "c6"]:
            page.click(f"#clue-{c}")
        self.assertIn("6/6", page.inner_text("#app"))
        page.fill("textarea[name='catatan']", "Bulu sayap 17 ekor 8 pangkal 19 leher 45 sama dengan 17 Agustus 1945")
        self.submit(page, "disc3")
        page.click(".stepper button[data-stage='4']")

        wrong = {"m1": "bln", "m2": "tgl", "m3": "thn19", "m4": "thn45", "m5": "bti", "m6": "khat"}
        for k, v in wrong.items():
            page.select_option(f"#mt-{k}", v)
        page.fill("textarea[name='pola']", "Angka bulu membentuk tanggal kemerdekaan")
        self.submit(page, "disc4")
        self.assertIn("4/6 pasangan tepat", page.inner_text("#app"))
        self.assertEqual(page.locator(".match-row.wrong").count(), 2)
        self.assertTrue(page.locator(".stepper button[data-stage='5']").is_disabled())
        page.select_option("#mt-m1", "tgl")
        page.select_option("#mt-m2", "bln")
        self.submit(page, "disc4")
        self.assertIn("Semua pasangan tepat dalam 2 percobaan", page.inner_text("#app"))

        page.click(".stepper button[data-stage='5']")
        page.check("input[name='verdict'][value='sebagian']")
        page.fill("textarea[name='revisi']", dugaan + " yaitu 17 Agustus 1945")
        self.assertIn("ins", page.inner_html("#diff-preview"))
        page.fill("form[data-handler='disc5'] textarea[name='bukti']", "Kartu catatan sejarah menyebut 17 Agustus 1945")
        self.submit(page, "disc5")
        page.click(".stepper button[data-stage='6']")
        page.fill("textarea[name='kesimpulan']", "Jumlah bulu Garuda 17 8 19 45 melambangkan tanggal proklamasi 17 Agustus 1945 dan pita berarti berbeda tetapi satu")
        page.check("input[name='konsep'][value='0']")
        self.submit(page, "disc6")
        self.assertIn("Misi tuntas", page.inner_text("#app"))
        stored = page.evaluate("() => JSON.parse(localStorage.getItem('jelajah.v1')).disc['rahasia-garuda']")
        self.assertEqual(stored["s2"]["dugaan"], dugaan)  # dugaan awal tetap utuh
        self.assertFalse(stored["s4"]["firstCorrect"])

        # ---- Inquiry: dari tautan misi ke penyelidikan masyarakat ----
        page.click("a[href='#/penyelidikan/masyarakat']")
        page.wait_for_function("location.hash === '#/penyelidikan/masyarakat'")
        page.fill("textarea[name='awal']", "Hak adalah yang kita terima dan kewajiban harus dilakukan")
        page.fill("textarea[name='menarik']", "Warga tidak mau kerja bakti")
        self.submit(page, "inq1")
        page.click(".stepper button[data-stage='2']")
        page.check("input[name='pilihan'][value='b']")
        page.fill("textarea[name='rumusan']", "Bagaimana hak dan kewajiban warga menjaga taman")
        self.submit(page, "inq2")
        self.assertNotIn("belum tepat", page.inner_text("#app"))  # ditolak: tanpa tanda tanya
        page.fill("textarea[name='rumusan']", "Bagaimana hak dan kewajiban warga menjaga taman?")
        self.submit(page, "inq2")
        self.assertIn("belum tepat", page.inner_text("#app"))
        page.check("input[name='pilihan'][value='c']")
        self.submit(page, "inq2")
        self.assertIn("ditemukan dalam 2 percobaan", page.inner_text("#app"))
        page.click(".stepper button[data-stage='3']")
        hip = "Jika semua warga menjalankan kewajiban menjaga taman maka hak bermain di taman bersih terpenuhi"
        page.fill("textarea[name='hipotesis']", hip)
        self.submit(page, "inq3")
        self.assertIn("Tahap 4 dari 6", page.inner_text("#app"))

        self.assertTrue(page.locator("button[data-action='inq4-done']").is_disabled())
        for sumber, temuan, jenis in [
            ("Observasi", "Ada tiga kantong sampah plastik", "kewajiban"),
            ("Wawancara", "Semua warga boleh memakai taman", "hak"),
            ("Dokumen", "Aturan: gunakan ayunan bergantian <b>x</b>", "keduanya"),
        ]:
            page.select_option("#dt-sumber", sumber)
            page.fill("form[data-handler='inqData'] textarea[name='temuan']", temuan)
            page.select_option("#dt-jenis", jenis)
            self.submit(page, "inqData")
        self.assertIn("Tabel data (3)", page.inner_text("#app"))
        self.assertEqual(page.locator("#app td b").count(), 0)
        page.click("button[data-action='inq4-done']")
        self.assertIn("Tahap 5 dari 6", page.inner_text("#app"))

        keys = page.evaluate("() => Object.fromEntries(DATA.INVESTIGATIONS.find(i => i.id === 'masyarakat').klasifikasi.map(k => [k.id, k.key]))")
        flipped = dict(keys, k1="kewajiban")
        for k, v in flipped.items():
            page.select_option(f"#kl-{k}", v)
        page.check("input[name='verdict'][value='diterima']")
        page.fill("form[data-handler='inq5'] textarea[name='bukti']", "Observasi menunjukkan sampah menumpuk karena kewajiban tidak dijalankan warga")
        self.submit(page, "inq5")
        self.assertIn("5/6 klasifikasi tepat", page.inner_text("#app"))
        page.select_option("#kl-k1", "hak")
        self.submit(page, "inq5")
        self.assertIn("Klasifikasi tepat dalam 2 percobaan", page.inner_text("#app"))

        page.click(".stepper button[data-stage='6']")
        self.assertEqual(page.input_value("textarea[name='kesimpulan']"), hip)
        page.fill("textarea[name='kesimpulan']", hip + " sehingga gotong royong kerja bakti penting bagi semua warga termasuk anak")
        self.assertIn("ins", page.inner_html("#diff-preview"))
        page.fill("textarea[name='aksi']", "Saya ikut kerja bakti setiap Minggu pagi")
        page.check("input[name='sila'][value='3']")
        self.submit(page, "inq6")
        self.assertIn("Penyelidikan tuntas", page.inner_text("#app"))
        inq = page.evaluate("() => JSON.parse(localStorage.getItem('jelajah.v1')).inq.masyarakat")
        self.assertEqual(inq["s3"]["hipotesis"], hip)
        self.assertEqual(len(inq["data"]), 3)

        # ---- Kuis (jawab semua benar) ----
        page.goto(self.url + "#/kuis")
        page.click("button[data-action='quiz-start']")
        answers = page.evaluate("() => Object.fromEntries(DATA.QUIZ.map(q => [q.id, q.answer]))")
        for qid, ans in answers.items():
            page.check(f"#q-{qid}-{ans}")
        self.submit(page, "quiz")
        self.assertIn("Tuntas", page.inner_text("#app"))

        # ---- Refleksi & sikap ----
        page.goto(self.url + "#/refleksi")
        page.fill("textarea[name='r1']", "Discovery menemukan konsep, inquiry menyelidiki")
        self.submit(page, "refleksi")
        page.click("#rtab-sikap")
        for i in range(1, 13):
            page.check(f"#sk-s{i}-4")
        self.submit(page, "sikap")
        self.assertIn("Sangat Baik", page.inner_text("#app"))

        # ---- Beranda menampilkan progres ----
        page.goto(self.url + "#/beranda")
        self.assertIn("6/18", page.inner_text("#app"))

        # ---- LKPD ----
        page.goto(self.url + "#/lkpd")
        self.assertIn("Lima Simbol di Dada Garuda", page.inner_text("#lkpd-preview"))
        page.select_option("#lk-item", "rahasia-garuda")
        page.check("input[data-key='filled']")
        self.assertIn("Tanggal 17 (hari kemerdekaan)", page.inner_text("#lkpd-preview"))
        page.select_option("#lk-type", "inq")
        page.select_option("#lk-item", "masyarakat")
        self.assertIn("Ada tiga kantong sampah plastik", page.inner_text("#lkpd-preview"))
        with page.expect_download() as dl:
            page.click("button[data-action='lkpd-doc']")
        self.assertTrue(dl.value.suggested_filename.endswith("-terisi.doc"))

        # ---- Ekspor portofolio ----
        page.goto(self.url + "#/portofolio")
        self.assertIn("Angka Rahasia pada Bulu Garuda — 6/6", page.inner_text("#app"))
        with page.expect_download() as dl:
            page.click("button[data-action='export-portfolio']")
        pf_path = os.path.join(tmp, dl.value.suggested_filename)
        dl.value.save_as(pf_path)
        with open(pf_path, encoding="utf-8") as fh:
            pf = json.load(fh)
        self.assertEqual((pf["app"], pf["type"]), ("jelajah-pancasila", "portfolio"))
        self.assertNotIn("drafts", pf["data"])

        # ---- Dosen ----
        dctx, dpage = self.new_page()
        dpage.goto(self.url + "#/dosen")
        dpage.set_input_files("input[data-change='dosen-import']", pf_path)
        self.assertIn("2201002", dpage.inner_text("#app"))
        self.assertEqual(dpage.locator("#app td img").count(), 0)
        dpage.goto(self.url + "#/dosen/2201002")
        for c in ["d1", "d2", "d3", "d4", "d5", "d6"]:
            dpage.check(f"#rb-disc-{c}-4")
        for c in ["i1", "i2", "i3", "i4", "i5", "i6"]:
            dpage.check(f"#rb-inq-{c}-3")
        # Discovery 100, Inquiry 75, kuis 100 -> 0.4*100 + 0.4*75 + 0.2*100 = 90
        self.assertIn("90", dpage.inner_text(".grid .card:nth-child(3) .stat"))
        dpage.fill("form[data-handler='dosen-catatan'] textarea", "Hipotesis sudah baik, tambah sumber data.")
        self.submit(dpage, "dosen-catatan")
        dpage.click("#dtab-inq")
        self.assertIn("Taman Bermain RT yang Kotor", dpage.inner_text("#dosen-panel"))
        dpage.click("#dtab-penilaian")
        with dpage.expect_download() as dl:
            dpage.click("button[data-action='dosen-feedback']")
        fb_path = os.path.join(tmp, dl.value.suggested_filename)
        dl.value.save_as(fb_path)
        dpage.goto(self.url + "#/dosen")
        with dpage.expect_download() as dl:
            dpage.click("button[data-action='dosen-csv']")
        csv_path = os.path.join(tmp, "rekap.csv")
        dl.value.save_as(csv_path)
        with open(csv_path, encoding="utf-8-sig") as fh:
            csv_text = fh.read()
        self.assertIn("2201002", csv_text)
        self.assertIn(",90,A,", csv_text)
        self.assertEqual(self.errors, [])
        dctx.close()

        # ---- Mahasiswa impor umpan balik ----
        page.goto(self.url + "#/portofolio")
        page.set_input_files("input[data-change='import-feedback']", fb_path)
        page.wait_for_selector("text=Umpan balik dosen")
        self.assertIn("tambah sumber data", page.inner_text("#app"))
        self.assertIn("90 (A)", page.inner_text("#app"))

        # Berkas portofolio aplikasi lain ditolak
        other = os.path.join(tmp, "lain.json")
        with open(other, "w", encoding="utf-8") as fh:
            json.dump({"app": "prakarsa-pancasila", "type": "portfolio", "data": {"profile": {"nim": "1"}}}, fh)
        page.set_input_files("input[data-change='import-portfolio']", other)
        page.wait_for_selector("#toast.show")
        self.assertIn("bukan portofolio JELAJAH", page.inner_text("#toast"))

        # ---- Aksesibilitas ----
        page.goto(self.url + "#/pengaturan")
        page.select_option("#set-scale", "1.3")
        page.check("input[data-key='contrast']")
        self.assertTrue(page.evaluate("document.documentElement.classList.contains('contrast')"))
        page.reload()
        self.assertEqual(page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--scale').trim()"), "1.3")

        for route in ["beranda", "materi", "penemuan", "penyelidikan", "kuis", "refleksi", "lkpd", "portofolio", "dosen", "tidak-ada"]:
            page.goto(self.url + "#/" + route)
            self.assertTrue(page.inner_text("#app h1"))

        self.assertEqual(self.errors, [])
        ctx.close()


if __name__ == "__main__":
    unittest.main(verbosity=2)
