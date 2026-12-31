import Cocoa
import WebKit

// Send the result once. Polling JavaScript can skew the timing under test.
final class Finish: NSObject, WKScriptMessageHandler {
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, let value = message.body as? String else { exit(2) }
        if message.name == "failed" {
            fputs("Invalid benchmark: \(value)\n", stderr)
            exit(2)
        }
        print(value)
        exit(0)
    }
}

let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let directory = URL(fileURLWithPath: CommandLine.arguments[1], isDirectory: true)
let rect = NSRect(x: 0, y: 0, width: 844, height: 390)
let window = NSWindow(contentRect: rect, styleMask: .borderless, backing: .buffered, defer: false)
let cfg = WKWebViewConfiguration()
cfg.websiteDataStore = .nonPersistent()
let finish = Finish()
for channel in ["finished", "failed"] {
    cfg.userContentController.add(finish, name: channel)
}
let source = try String(contentsOf: directory.appendingPathComponent("route.js"), encoding: .utf8)
cfg.userContentController.addUserScript(WKUserScript(source: source, injectionTime: .atDocumentStart, forMainFrameOnly: true))
let web = WKWebView(frame: rect, configuration: cfg)
window.contentView = web
window.orderBack(nil)
web.loadFileURL(directory.appendingPathComponent("Park.html"), allowingReadAccessTo: directory)
DispatchQueue.main.asyncAfter(deadline: .now()+95) { exit(2) }
app.run()
