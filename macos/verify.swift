// verify.swift — lädt den Klon in einer WKWebView (WebKit!) und prüft Zustand + Snapshot
import Cocoa
import WebKit

final class Probe: NSObject, WKNavigationDelegate {
    var webView: WKWebView!
    var window: NSWindow!
    let outDir: URL
    var done = false

    init(outDir: URL) {
        self.outDir = outDir
        super.init()
    }

    func run() {
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()
        webView = WKWebView(frame: NSRect(x: 0, y: 0, width: 1320, height: 880), configuration: config)
        webView.navigationDelegate = self

        window = NSWindow(contentRect: NSRect(x: -3000, y: -3000, width: 1320, height: 880),
                          styleMask: [.borderless], backing: .buffered, defer: false)
        window.contentView = webView
        window.orderBack(nil)

        let res = CommandLine.arguments.count > 1
            ? URL(fileURLWithPath: CommandLine.arguments[1])
            : (Bundle.main.resourceURL ?? URL(fileURLWithPath: "."))
        let index = res.appendingPathComponent("index.html")
        webView.loadFileURL(index, allowingReadAccessTo: res)
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.6) {
            guard CommandLine.arguments.count > 2 else { self.probe(); return }
            self.webView.evaluateJavaScript(CommandLine.arguments[2]) { result, err in
                if let err = err { print("JS-FEHLER: \(err.localizedDescription)") }
                if let result = result { print("ERGEBNIS: \(result)") }
                DispatchQueue.main.asyncAfter(deadline: .now() + 1.2) { self.probe() }
            }
        }
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        print("NAV-FEHLER: \(error.localizedDescription)")
        NSApp.terminate(nil)
    }

    func probe() {
        // 1) DOM-Zustand + WebKit-Besonderheiten abfragen
        let jsState = """
        (() => {
          const svg = document.getElementById('score');
          const cp = svg && svg._cp;
          const glyph = document.querySelector('.clef');
          const box = glyph ? glyph.getBoundingClientRect() : null;
          return JSON.stringify({
            hasCp: !!cp,
            slots: cp ? cp.slots.length : -1,
            svgSize: [svg.getAttribute('width'), svg.getAttribute('height')],
            children: svg.childNodes.length,
            clefBox: box ? [Math.round(box.width), Math.round(box.height)] : null,
            meta: (document.getElementById('exMeta')||{}).textContent,
            filled: (document.getElementById('stFilled')||{}).textContent,
            fbhint: (document.getElementById('stVerdict')||{}).textContent,
            theory: typeof window.Theory,
            ls: (() => { try { localStorage.setItem('__probe','1'); return localStorage.getItem('__probe'); } catch(e) { return 'BLOCKIERT: '+e.name; } })()
          });
        })()
        """
        webView.evaluateJavaScript(jsState) { result, error in
            print("ZUSTAND: \(result ?? "nil") \(error.map { "FEHLER: \($0.localizedDescription)" } ?? "")")
            // 2) Snapshot
            let cfg = WKSnapshotConfiguration()
            cfg.rect = NSRect(x: 0, y: 0, width: 1320, height: 880)
            self.webView.takeSnapshot(with: cfg) { image, err in
                if let image = image, let tiff = image.tiffRepresentation,
                   let rep = NSBitmapImageRep(data: tiff),
                   let png = rep.representation(using: .png, properties: [:]) {
                    let url = self.outDir.appendingPathComponent("webkit-snapshot.png")
                    try? png.write(to: url)
                    print("SNAPSHOT: \(url.path)")
                } else {
                    print("SNAPSHOT FEHLER: \(err?.localizedDescription ?? "unbekannt")")
                }
                NSApp.terminate(nil)
            }
        }
    }
}

let outDir = URL(fileURLWithPath: "/tmp")
let app = NSApplication.shared
app.setActivationPolicy(.prohibited)
let probe = Probe(outDir: outDir)
probe.run()
DispatchQueue.main.asyncAfter(deadline: .now() + 12) {
    print("TIMEOUT")
    NSApp.terminate(nil)
}
app.run()
