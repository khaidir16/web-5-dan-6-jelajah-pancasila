"""Uji JELAJAH dengan Playwright (Chromium).

Jalankan dari akar proyek:  python3 tests/test_app.py
Server statis dijalankan otomatis pada port acak.
"""
import functools
import http.server
import json
import os
import socketserver
import sys
import tempfile
import threading
import unittest

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class QuietServer(socketserver.ThreadingTCPServer):
    def handle_error(self, request, client_address):
        if not isinstance(sys.exc_info()[1], (BrokenPipeError, ConnectionResetError)):
            super().handle_error(request, client_address)


def start_server():
    handler = functools.partial(QuietHandler, directory=ROOT)
    # Multi-thread: WebKit menahan koneksi keep-alive sehingga server satu-thread bisa macet.
    httpd = QuietServer(("127.0.0.1", 0), handler)
    httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


class Base(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.httpd = start_server()
        cls.url = f"http://127.0.0.1:{cls.httpd.server_address[1]}/index.html"
        cls.pw = sync_playwright().start()
        # TEST_BROWSER=webkit|chromium dan TEST_DEVICE="iPhone 15 Pro Max" untuk uji lintas perangkat.
        cls.browser = getattr(cls.pw, os.environ.get("TEST_BROWSER", "chromium")).launch()
        dev = os.environ.get("TEST_DEVICE")
        cls.device = {k: v for k, v in cls.pw.devices[dev].items() if k != "default_browser_type"} if dev else {}

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.pw.stop()
        cls.httpd.shutdown()
        cls.httpd.server_close()

    def new_page(self, motion=False):
        # Uji fungsional memakai reduced motion agar tidak bergantung pada waktu animasi.
        ctx = self.browser.new_context(**self.device, accept_downloads=True, reduced_motion="no-preference" if motion else "reduce")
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
            sealOk: C.checkSeal(C.seal({a: 1, b: {y: 2, x: [1, 2]}})),
            sealOrder: C.seal({b: {x: [1, 2], y: 2}, a: 1}).seal === C.seal({a: 1, b: {y: 2, x: [1, 2]}}).seal,
            sealTamper: (() => { const o = C.seal({a: 1, b: 2}); o.b = 3; return C.checkSeal(o); })(),
            sealNone: C.checkSeal({a: 1}),
            items: C.itemAnalysis([{id:'x', answer:1}, {id:'y', answer:0}, {id:'z', answer:2}],
              [{order:['x','y'], answers:{x:1, y:1}}, {order:['x','y'], answers:{x:1}}, {order:['x'], answers:{x:0}}]),
            dist: C.stageDistribution(['a', 'b'], [{a:{s1:{}, s2:{}}}, {a:{s1:{}}}, {a:{opened:['c1']}}, {}], 6),
            fit: [C.fitWithin(1280, 960, 640), C.fitWithin(300, 200, 640)],
            alloc: C.allocateMinutes(56, [1, 1, 2, 2, 1.5, 1.5]),
            plan: (() => { const q = C.pickQuiz(DATA.QUIZ, DATA.QUIZ_PLAN); return {n: q.length, hots: q.filter(x => x.level === 'HOTS').length, uniq: new Set(q.map(x => x.id)).size}; })(),
            levels: DATA.QUIZ.every(q => DATA.QUIZ_LEVELS[q.level]),
            bankOk: Object.entries(DATA.QUIZ_PLAN).every(([lv, n]) => DATA.QUIZ.filter(q => q.level === lv).length >= n),
            cekOk: DATA.MISSIONS.concat(DATA.INVESTIGATIONS).every(x => x.cek.length === 3 && x.cek.every(q => q.answer < q.opsi.length)),
            badMission: C.validateCustomMission({id:'k-a', judul:'A', fase:'F', tema:'T', ringkas:'R', kesimpulanModel:'K', narasi:['n'], pemantik:['p'],
              clues:[{id:'c1', judul:'x', isi:'y'}, {id:'c2', judul:'x', isi:'y'}], konsep:['k'],
              matching:{instruksi:'i', options:[{value:'1', label:'S1'}, {value:'2', label:'S2'}], items:[{id:'m1', teks:'a', key:'1'}, {id:'m2', teks:'b', key:'2'}, {id:'m3', teks:'c', key:'9'}]}}),
            builtinAsCustom: C.validateCustomMission(DATA.MISSIONS[0]).ok,
            invAsCustom: C.validateCustomInvestigation(Object.assign({}, DATA.INVESTIGATIONS[0], {id: 'k-x'})).ok,
            kontenBad: C.validateKonten({app: 'lain', type: 'konten'}).ok,
            models: DATA.MODELS.length,
            nullClues: (() => { try { return C.validateCustomMission({id:'k-a', clues:[null, null], matching:{options:[null], items:[null]}}).ok; } catch (e) { return 'throw'; } })(),
            badSubId: C.validateCustomInvestigation(Object.assign({}, DATA.INVESTIGATIONS[0], {id: 'k-x',
              rumusanOpsi: DATA.INVESTIGATIONS[0].rumusanOpsi.map((o, i) => i ? o : Object.assign({}, o, {id: '"><img src=x>'}))})).ok,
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
        self.assertEqual(r["sealOk"], "utuh")
        self.assertTrue(r["sealOrder"])
        self.assertEqual(r["sealTamper"], "berubah")
        self.assertEqual(r["sealNone"], "tanpa")
        items = {i["id"]: i for i in r["items"]}
        self.assertEqual((items["x"]["n"], items["x"]["correct"], items["x"]["p"]), (3, 2, 0.67))
        self.assertEqual((items["y"]["n"], items["y"]["p"]), (2, 0))
        self.assertIsNone(items["z"]["p"])
        self.assertEqual(r["items"][0]["id"], "y")  # tersukar di atas
        self.assertEqual(r["dist"][0]["started"], 3)
        self.assertEqual(r["dist"][0]["counts"][:3], [1, 1, 1])
        self.assertEqual(r["dist"][1]["started"], 0)
        self.assertEqual(r["fit"], [{"w": 640, "h": 480}, {"w": 300, "h": 200}])
        self.assertEqual(sum(r["alloc"]), 56)
        self.assertEqual(r["plan"], {"n": 15, "hots": 5, "uniq": 15})
        self.assertTrue(r["levels"])
        self.assertTrue(r["bankOk"])
        self.assertTrue(r["cekOk"])
        self.assertFalse(r["badMission"]["ok"])
        self.assertIn("daftar pilihan", r["badMission"]["errors"][0])
        self.assertFalse(r["builtinAsCustom"])  # ID bawaan tidak diawali k-
        self.assertTrue(r["invAsCustom"])
        self.assertFalse(r["kontenBad"])
        self.assertEqual(r["models"], 10)
        self.assertIs(r["nullClues"], False)
        self.assertFalse(r["badSubId"])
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
        cek = page.evaluate("() => DATA.MISSIONS.find(m => m.id === 'rahasia-garuda').cek.map(q => [q.id, q.answer])")
        page.check(f"#cek-{cek[0][0]}-{(cek[0][1] + 1) % 4}")  # satu jawaban salah
        for qid, ans in cek[1:]:
            page.check(f"#cek-{qid}-{ans}")
        self.submit(page, "cek")
        self.assertIn("2/3", page.inner_text("#app"))
        page.check(f"#cek-{cek[0][0]}-{cek[0][1]}")
        self.submit(page, "cek")
        self.assertIn("3/3", page.inner_text("#app"))
        self.assertIn("percobaan ke-2", page.inner_text("#app"))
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
        photo = os.path.join(ROOT, "assets", "icon-512.png")
        for i, (sumber, temuan, jenis) in enumerate([
            ("Observasi", "Ada tiga kantong sampah plastik", "kewajiban"),
            ("Wawancara", "Semua warga boleh memakai taman", "hak"),
            ("Dokumen", "Aturan: gunakan ayunan bergantian <b>x</b>", "keduanya"),
        ]):
            if i == 0:
                page.set_input_files("#dt-foto", photo)
            page.select_option("#dt-sumber", sumber)
            page.fill("form[data-handler='inqData'] textarea[name='temuan']", temuan)
            page.select_option("#dt-jenis", jenis)
            self.submit(page, "inqData")
        self.assertIn("Tabel data (3)", page.inner_text("#app"))
        page.wait_for_selector("#app td img.thumb")
        self.assertEqual(page.locator("#app td img.thumb").count(), 1)
        foto = page.evaluate("() => JSON.parse(localStorage.getItem('jelajah.v1')).inq.masyarakat.data.find(d => d.foto).foto")
        self.assertTrue(foto.startswith("data:image/jpeg;base64,"))
        dims = page.evaluate("(src) => new Promise(r => { const i = new Image(); i.onload = () => r([i.width, i.height]); i.src = src; })", foto)
        self.assertEqual(dims, [512, 512])  # di bawah batas 640 px, ukuran asli dipertahankan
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
        answers = page.evaluate("() => App.ui.quiz.order.map(id => [id, DATA.QUIZ.find(q => q.id === id).answer])")
        self.assertEqual(len(answers), 15)
        for qid, ans in answers:
            page.check(f"#q-{qid}-{ans}")
        self.submit(page, "quiz")
        self.assertIn("Tuntas", page.inner_text("#app"))
        self.assertIn("HOTS (C4–C6)", page.inner_text("#app"))
        self.assertIn("5/5", page.inner_text("#app"))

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
        tampered = dict(pf)
        tampered["data"] = json.loads(json.dumps(pf["data"]))
        tampered["data"]["profile"]["nim"] = "2201999"
        tampered["data"]["quiz"]["attempts"][0]["score"] = 100
        tp_path = os.path.join(tmp, "palsu.json")
        with open(tp_path, "w", encoding="utf-8") as fh:
            json.dump(tampered, fh)
        dpage.set_input_files("input[data-change='dosen-import']", [pf_path, tp_path])
        dpage.wait_for_selector("text=2201999")
        self.assertIn("2201002", dpage.inner_text("#app"))
        row_ok = dpage.locator("tr", has_text="2201002").inner_text()
        row_bad = dpage.locator("tr", has_text="2201999").inner_text()
        self.assertIn("Berkas utuh", row_ok)
        self.assertIn("diubah", row_bad)
        stored_dosen = dpage.evaluate("() => localStorage.getItem('jelajah.dosen.v1')")
        self.assertNotIn("data:image", stored_dosen)
        self.assertNotIn("grades", stored_dosen)
        evil = json.loads(json.dumps(pf))
        evil["data"]["profile"]["nim"] = "6660000"
        evil["data"]["disc"]["simbol-sila"] = {"s1": {"pengamatan": "x", "at": "2026-01-01"}, "cek": {"correct": "<img src=x onerror=window.__x=1>", "total": 3, "tries": 1}}
        evil["data"]["konten"] = {"missions": [{"id": "k-a", "clues": [None, None]}], "investigations": []}
        ev_path = os.path.join(tmp, "jahat.json")
        with open(ev_path, "w", encoding="utf-8") as fh:
            json.dump(evil, fh)
        dpage.set_input_files("input[data-change='dosen-import']", ev_path)
        dpage.wait_for_selector("text=6660000")
        dpage.goto(self.url + "#/dosen/6660000")
        dpage.click("#dtab-disc")
        self.assertEqual(dpage.locator("#dosen-panel img").count(), 0)
        self.assertIsNone(dpage.evaluate("window.__x"))
        dpage.goto(self.url + "#/dosen")
        dpage.click("button[data-action='dosen-del'][data-nim='6660000']")
        dpage.click("#dltab-analitik")
        panel = dpage.inner_text("#dosen-list-panel")
        self.assertIn("Analisis butir kuis", panel)
        self.assertIn("Sebaran tahap: misi Discovery", panel)
        self.assertIn("Angka Rahasia pada Bulu Garuda", panel)
        dpage.click("#dltab-daftar")
        dpage.click("button[data-action='dosen-del'][data-nim='2201999']")
        self.assertEqual(dpage.locator("#app td img").count(), 0)
        dpage.goto(self.url + "#/dosen/2201002")
        dpage.click("#dtab-penilaian")
        for c in ["d1", "d2", "d3", "d4", "d5", "d6"]:
            dpage.check(f"#rb-disc-{c}-4")
        for c in ["i1", "i2", "i3", "i4", "i5", "i6"]:
            dpage.check(f"#rb-inq-{c}-3")
        # Discovery 100, Inquiry 75, kuis 100 -> 0.4*100 + 0.4*75 + 0.2*100 = 90
        self.assertIn("90", dpage.inner_text(".grid .card:nth-child(3) .stat"))
        dpage.fill("form[data-handler='dosen-catatan'] textarea", "Hipotesis sudah baik, tambah sumber data.")
        self.submit(dpage, "dosen-catatan")
        dpage.click("#dtab-inq")
        self.assertEqual(dpage.locator("#dosen-panel img.thumb").count(), 1)  # foto tersedia selama sesi impor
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
        with open(fb_path, encoding="utf-8") as fh:
            fb_fake = json.load(fh)
        fb_fake["nilaiAkhir"] = 100
        fake_path = os.path.join(tmp, "umpan-palsu.json")
        with open(fake_path, "w", encoding="utf-8") as fh:
            json.dump(fb_fake, fh)
        page.set_input_files("input[data-change='import-feedback']", fake_path)
        page.wait_for_selector("#toast.show")
        self.assertIn("tidak utuh", page.inner_text("#toast"))
        fb_old = dict(fb_fake)
        fb_old["nilaiAkhir"] = 90
        fb_old.pop("seal", None)
        old_path = os.path.join(tmp, "umpan-lama.json")
        with open(old_path, "w", encoding="utf-8") as fh:
            json.dump(fb_old, fh)
        page.evaluate("document.getElementById('toast').className = 'toast'")
        page.set_input_files("input[data-change='import-feedback']", old_path)
        page.wait_for_selector("#toast.show")
        self.assertIn("tanpa segel", page.inner_text("#toast"))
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

        for route in ["beranda", "materi", "penemuan", "penyelidikan", "kuis", "refleksi", "lkpd", "modul", "kelas", "konten", "portal", "portofolio", "dosen", "tidak-ada"]:
            page.goto(self.url + "#/" + route)
            self.assertTrue(page.inner_text("#app h1"))

        self.assertEqual(self.errors, [])
        ctx.close()


class TeacherTools(Base):
    def submit(self, page, handler):
        page.click(f"form[data-handler='{handler}'] button[type='submit']")

    def test_konten_modul_kelas_portal(self):
        ctx, page = self.new_page()
        tmp = tempfile.mkdtemp()
        page.fill("input[name='nama']", "Dewi")
        page.fill("input[name='nim']", "2201003")
        self.submit(page, "profile")

        # ---- Editor konten: misi kustom dengan validasi ----
        page.goto(self.url + "#/konten")
        page.click("#ktab-misi")
        form = "form[data-handler='konten-misi']"
        page.fill(f"{form} input[name='judul']", "Rumah Adat <b>Daerahku</b>")
        page.fill(f"{form} input[name='tema']", "Rumah adat")
        page.fill(f"{form} input[name='ringkas']", "Mencocokkan rumah adat dengan provinsinya.")
        page.fill(f"{form} textarea[name='narasi']", "Kelas membuat album rumah adat Nusantara.")
        page.fill(f"{form} textarea[name='pemantik']", "Dari mana asal rumah ini?")
        page.fill(f"{form} textarea[name='clues']", "Rumah Gadang | Atap bergonjong dari Sumatera Barat\nJoglo | Rumah adat Jawa Tengah")
        page.check(f"{form} input[name='tipe'][value='kustom']")
        page.fill(f"{form} textarea[name='pilihan']", "Sumatera Barat\nJawa Tengah\nPapua")
        page.fill(f"{form} textarea[name='butir']", "Rumah Gadang | 1\nJoglo | Jawa Tengah\nHonai | 9")
        page.fill(f"{form} textarea[name='konsep']", "Setiap daerah punya rumah adat khas")
        page.fill(f"{form} textarea[name='kesimpulanModel']", "Rumah adat menunjukkan keberagaman budaya Indonesia.")
        self.submit(page, "konten-misi")
        self.assertIn("daftar pilihan", page.inner_text("#konten-errors"))
        page.fill(f"{form} textarea[name='butir']", "Rumah Gadang | 1\nJoglo | Jawa Tengah\nHonai | Papua")
        self.submit(page, "konten-misi")
        self.assertIn("Rumah Adat <b>Daerahku</b>", page.inner_text("#konten-panel"))
        self.assertEqual(page.locator("#konten-panel b").count(), 0)
        mid = page.evaluate("() => JSON.parse(localStorage.getItem('jelajah.v1')).konten.missions[0].id")
        self.assertTrue(mid.startswith("k-"))

        page.goto(self.url + "#/penemuan")
        self.assertIn("Rumah Adat", page.inner_text("#app"))
        page.goto(self.url + f"#/penemuan/{mid}")
        page.fill("textarea[name='pengamatan']", "Ada gambar rumah dengan atap runcing dan tiang")
        self.submit(page, "disc1")
        page.goto(self.url + "#/beranda")
        self.assertIn("1/24", page.inner_text("#app"))  # 4 misi x 6 tahap

        # Sunting lalu ekspor paket
        page.goto(self.url + "#/konten")
        page.click("button[data-action='konten-edit']")
        self.assertEqual(page.input_value(f"{form} textarea[name='butir']"), "Rumah Gadang | 1\nJoglo | 2\nHonai | 3")
        page.fill(f"{form} input[name='judul']", "Rumah Adat Nusantara")
        page.fill(f"{form} textarea[name='butir']", "Rumah Gadang | 1\nJoglo | 2\nHonai | 7")
        self.submit(page, "konten-misi")
        self.assertIn("daftar pilihan", page.inner_text("#konten-errors"))
        self.assertEqual(page.input_value(f"{form} input[name='judul']"), "Rumah Adat Nusantara")
        self.assertIn("Honai | 7", page.input_value(f"{form} textarea[name='butir']"))
        page.fill(f"{form} textarea[name='butir']", "Rumah Gadang | 1\nJoglo | 2\nHonai | 3")
        self.submit(page, "konten-misi")
        self.assertIn("Rumah Adat Nusantara", page.inner_text("#konten-panel"))
        with page.expect_download() as dl:
            page.click("button[data-action='konten-export']")
        pk_path = os.path.join(tmp, "paket.json")
        dl.value.save_as(pk_path)

        # ---- Modul ajar ----
        page.goto(self.url + "#/modul")
        page.fill("#md-sekolah", "SD Uji Coba")
        page.press("#md-sekolah", "Tab")
        self.assertNotEqual(page.evaluate("document.activeElement.id"), "md-sekolah")
        prev = page.inner_text("#modul-preview")
        self.assertIn("SD Uji Coba", prev)
        self.assertIn("MODUL AJAR PENDIDIKAN PANCASILA", prev)
        self.assertIn("Pertemuan 2 — Inquiry Learning", prev)
        self.assertIn("Dewi", prev)
        page.select_option("#md-type", "inq")
        page.select_option("#md-item", "rumah")
        page.fill("#md-jp", "3")
        page.press("#md-jp", "Tab")
        prev = page.inner_text("#modul-preview")
        self.assertIn("hak dan kewajiban anak di rumah", prev)
        self.assertIn("3 JP × 35 menit", prev)
        self.assertNotIn("Discovery Learning", prev.split("C. Lampiran")[0])
        with page.expect_download() as dl:
            page.click("button[data-action='modul-doc']")
        self.assertTrue(dl.value.suggested_filename.startswith("Modul-Ajar-inq-rumah"))

        # ---- Mode kelas ----
        page.goto(self.url + "#/kelas/inq/rumah")
        self.assertTrue(page.evaluate("document.body.classList.contains('kelas-mode')"))
        self.assertFalse(page.is_visible(".site-header"))
        for _ in range(3):
            page.click("button[data-action='kelas-stage'][data-dir='1']")
        self.assertIn("Mengumpulkan data", page.inner_text("#kelas-title"))
        self.assertEqual(page.locator(".kelas .clue").count(), 0)
        page.click("#kelas-reveal")
        self.assertEqual(page.locator(".kelas .clue").count(), 1)
        page.keyboard.press("ArrowRight")
        self.assertIn("Menguji hipotesis", page.inner_text("#kelas-title"))
        self.assertNotIn("→ Hak", page.inner_text(".kelas-body"))
        page.click("button[data-action='kelas-key']")
        self.assertIn("→ Hak", page.inner_text(".kelas-body"))
        self.assertEqual(page.evaluate("document.activeElement.id"), "kelas-key")
        page.click("#timer-toggle")
        page.wait_for_timeout(1300)
        self.assertNotEqual(page.inner_text("#kelas-timer"), "10:00")
        page.keyboard.press("Escape")
        page.wait_for_function("location.hash === '#/kelas'")
        self.assertFalse(page.evaluate("document.body.classList.contains('kelas-mode')"))
        page.fill("#acak-nama", "\n".join(f"Siswa {i}" for i in range(1, 8)))
        page.fill("#acak-jumlah", "3")
        self.submit(page, "acak-kelompok")
        self.assertEqual(page.locator("h3", has_text="Kelompok").count(), 3)

        # ---- Portal ----
        page.goto(self.url + "#/portal")
        self.assertIn("Group Investigation", page.inner_text("#app"))
        page.check("#goal-konsep")
        self.assertIn("Discovery Learning", page.inner_text("#rek-hasil"))
        self.assertNotIn("Inquiry Learning", page.inner_text("#rek-hasil"))

        # ---- Portofolio dengan konten kustom terbaca dosen; paket konten di perangkat lain ----
        page.goto(self.url + "#/portofolio")
        with page.expect_download() as dl:
            page.click("button[data-action='export-portfolio']")
        pf_path = os.path.join(tmp, "pf.json")
        dl.value.save_as(pf_path)
        dctx, dpage = self.new_page()
        dpage.goto(self.url + "#/dosen")
        dpage.set_input_files("input[data-change='dosen-import']", pf_path)
        dpage.goto(self.url + "#/dosen/2201003")
        dpage.click("#dtab-disc")
        self.assertIn("Rumah Adat Nusantara — 1/6", dpage.inner_text("#dosen-panel"))
        dpage.goto(self.url + "#/konten")
        dpage.set_input_files("input[data-change='konten-import']", pk_path)
        dpage.wait_for_selector("text=Rumah Adat Nusantara")
        dctx.close()

        self.assertEqual(self.errors, [])
        ctx.close()


class Animations(Base):
    STATE = """() => {
      const s = App.defaultState();
      s.profile = {nama: 'Tika', nim: '1', kelas: '', prodi: ''};
      s.disc['simbol-sila'] = {s1: {}, s2: {}, s3: {}};
      s.quiz.attempts = [{score: 80, correct: 12, total: 15}];
      s.badgesSeen = [];
      localStorage.setItem('jelajah.v1', JSON.stringify(s));
    }"""

    def test_enter_reveal_count_ring_badge(self):
        ctx, page = self.new_page(motion=True)
        page.evaluate(self.STATE)
        page.reload()
        self.assertIn("page-enter", page.get_attribute("#app", "class") or "")
        self.assertGreater(page.locator("#app .reveal").count(), 5)
        page.wait_for_selector(".badge-pop")
        self.assertIn("Juara Kuis", page.inner_text(".badge-pop"))
        page.wait_for_timeout(1600)
        self.assertEqual(page.inner_text(".ring-card .stat >> nth=0"), "3/18")
        ring = page.evaluate("() => { const c = document.querySelector('.ring .fg'); return [c.style.strokeDashoffset, c.getAttribute('stroke-dashoffset')]; }")
        self.assertAlmostEqual(float(ring[0].replace('px', '')), float(ring[1]), places=1)
        for y in range(0, 6000, 400):
            page.evaluate("window.scrollBy(0, 400)")
            page.wait_for_timeout(60)
        page.wait_for_timeout(1500)
        self.assertEqual(page.locator("#app .reveal").count(), 0)
        self.assertIn("Juara Kuis", page.evaluate("JSON.parse(localStorage.getItem('jelajah.v1')).badgesSeen"))
        page.reload()
        page.wait_for_timeout(600)
        self.assertEqual(page.locator(".badge-pop").count(), 0)  # tidak muncul ulang

        page.evaluate("window.scrollTo(0, 0)")
        page.wait_for_timeout(700)
        box = page.locator(".hero .btn-secondary").bounding_box()
        page.mouse.move(box["x"] + 20, box["y"] + 10)
        page.mouse.down()
        self.assertEqual(page.locator(".hero .btn-secondary .ripple").count(), 1)
        page.mouse.up()

        page.goto(self.url + "#/kelas/disc/simbol-sila")
        page.click("button[data-action='kelas-stage'][data-dir='1']")
        self.assertIn("slide-next", page.get_attribute(".kelas-body", "class"))
        page.keyboard.press("ArrowLeft")
        self.assertIn("slide-prev", page.get_attribute(".kelas-body", "class"))
        self.assertEqual(self.errors, [])
        ctx.close()

    def test_reduced_motion_disables(self):
        ctx, page = self.new_page()
        page.evaluate(self.STATE)
        page.reload()
        self.assertNotIn("page-enter", page.get_attribute("#app", "class") or "")
        self.assertEqual(page.locator("#app .reveal").count(), 0)
        self.assertEqual(page.inner_text(".ring-card .stat >> nth=0"), "3/18")
        page.wait_for_selector(".badge-pop")  # popup tetap tampil, hanya tanpa gerak
        self.assertEqual(page.evaluate("document.querySelectorAll('.confetti').length"), 0)
        # Pengaturan "Kurangi animasi" di aplikasi juga mematikan animasi walau sistem mengizinkan.
        ctx2, page2 = self.new_page(motion=True)
        page2.evaluate(self.STATE + "")
        page2.evaluate("() => { const s = JSON.parse(localStorage.getItem('jelajah.v1')); s.settings.motion = true; localStorage.setItem('jelajah.v1', JSON.stringify(s)); }")
        page2.reload()
        self.assertEqual(page2.locator("#app .reveal").count(), 0)
        self.assertTrue(page2.evaluate("document.documentElement.classList.contains('reduce-motion')"))
        ctx2.close()
        ctx.close()


class Platform(Base):
    def test_platform_specific_ui(self):
        ctx, page = self.new_page()
        ios = page.evaluate("App.platform.ios")
        android = page.evaluate("App.platform.android")
        page.goto(self.url + "#/pengaturan")
        self.assertEqual(page.locator("#ios-storage").count(), 1 if ios else 0)
        self.assertEqual(page.locator("#ios-install").count(), 1 if ios else 0)
        if android:
            self.assertIn("Instal aplikasi", page.inner_text("#app"))
        page.goto(self.url + "#/kelas/disc/simbol-sila")
        fs = page.evaluate("!!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)")
        self.assertEqual(page.locator("button[data-action='kelas-fullscreen']").count(), 1 if fs else 0)
        # Halaman tidak boleh lebih lebar dari layar (memicu zoom-out di HP).
        for route in ["beranda", "dosen", "materi", "kelas", "pengaturan", "kelas/inq/rumah"]:
            page.goto(self.url + "#/" + route)
            self.assertLessEqual(page.evaluate("document.documentElement.scrollWidth"), page.viewport_size["width"], route)
        self.assertEqual(self.errors, [])
        ctx.close()


class Offline(Base):
    def test_works_offline(self):
        ctx, page = self.new_page()
        page.wait_for_function("navigator.serviceWorker && navigator.serviceWorker.ready.then(() => true)")
        page.wait_for_function("caches.open('jelajah-v5').then(c => c.keys()).then(k => k.length >= 20)")
        page.evaluate("caches.open('prakarsa-v2').then(c => c.put('/x', new Response('x')))")
        page.goto(self.url.replace("index.html", "manifest.webmanifest"))
        page.goto(self.url)
        self.assertIn("Jelajahi, temukan", page.inner_text("#app h1"))
        self.assertTrue(page.evaluate("caches.has('prakarsa-v2')"))
        ctx.set_offline(True)
        page.reload()
        self.assertIn("Jelajahi, temukan", page.inner_text("#app h1"))
        page.goto(self.url + "#/materi")
        self.assertEqual(page.inner_text("#app h1"), "Materi")
        ctx.set_offline(False)
        ctx.close()


if __name__ == "__main__":
    unittest.main(verbosity=2)
