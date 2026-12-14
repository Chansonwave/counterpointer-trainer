// test-playhead.swift — prüft in WKWebView, ob der Playhead mitläuft
// (Fenster sichtbar, weil requestAnimationFrame in verdeckten Fenstern gedrosselt wird)
import Cocoa
import WebKit

final class Probe: NSObject, WKNavigationDelegate {
    var webView: WKWebView!
    var window: NSWindow!
    var samples: [String] = []
    var index = 0

    func run(res: URL) {
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()

        webView = WKWebView(frame: NSRect(x: 0, y: 0, width: 900, height: 620), configuration: config)
        webView.navigationDelegate = self
        window = NSWindow(contentRect: NSRect(x: 120, y: 120, width: 900, height: 620),
                          styleMask: [.titled, .closable], backing: .buffered, defer: false)
        window.title = "Playhead-Test"
        window.contentView = webView
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
        webView.loadFileURL(res.appendingPathComponent("index.html"), allowingReadAccessTo: res)
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.8) {
            webView.evaluateJavaScript(self.jsSetup) { _, _ in
                DispatchQueue.main.asyncAfter(deadline: .now() + 2.2) {
                    webView.evaluateJavaScript("document.getElementById('btnPlay').click()") { _, _ in
                        self.sample()
                    }
                }
            }
        }
    }

    var jsSetup: String {
        return """
        (function () {
          var s = document.getElementById('tempo');
          s.value = '150';
          s.dispatchEvent(new Event('input'));
          document.getElementById('btnSolution').click();
          return 'ok';
        })()
        """
    }

    var jsSample: String {
        return """
        (function () {
          var g = document.querySelector('.playhead');
          var tr = g ? (g.getAttribute('transform') || '') : '';
          var parts = tr.split('(');
          var x = parts.length > 1 ? parts[1].split(',')[0] : 'none';
          return x + '|' + (g ? g.getAttribute('opacity') : 'none') + '|' + window.Sound.isPlaying();
        })()
        """
    }

    func sample() {
        webView.evaluateJavaScript(jsSample) { value, _ in
            self.samples.append("\(self.index * 500)ms=" + "\(value ?? "nil")")
            self.index += 1
            if self.index >= 12 {
                print("PLAYHEAD-TEST: " + self.samples.joined(separator: " | "))
                NSApp.terminate(nil)
            } else {
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) { self.sample() }
            }
        }
    }
}

let res = URL(fileURLWithPath: CommandLine.arguments.count > 1 ? CommandLine.arguments[1] : ".")
let app = NSApplication.shared
app.setActivationPolicy(.regular)
let probe = Probe()
probe.run(res: res)
DispatchQueue.main.asyncAfter(deadline: .now() + 30) { print("TIMEOUT"); NSApp.terminate(nil) }
app.run()
