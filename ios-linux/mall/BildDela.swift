import Foundation
import UIKit
import Capacitor

// Delar en bild (JPEG i base64) och en text med iOS delningsruta. Används när matchresultatet delas (delaBild i spel/js/telefon.js).
@objc(BildDela)
public class BildDela: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "BildDela"
    public let jsName = "BildDela"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "dela", returnType: CAPPluginReturnPromise)
    ]

    @objc func dela(_ call: CAPPluginCall) {
        guard let s = call.getString("data"), let data = Data(base64Encoded: s) else {
            call.reject("ingen bild")
            return
        }
        let fil = FileManager.default.temporaryDirectory.appendingPathComponent("gobble-town.jpg")
        do { try data.write(to: fil, options: .atomic) } catch {
            call.reject("kunde inte spara bilden")
            return
        }
        var saker: [Any] = [fil]
        if let text = call.getString("text") { saker.append(text) }
        DispatchQueue.main.async { [weak self] in
            guard let vy = self?.bridge?.viewController else {
                call.reject("ingen vy")
                return
            }
            let ruta = UIActivityViewController(activityItems: saker, applicationActivities: nil)
            ruta.completionWithItemsHandler = { _, klart, _, _ in call.resolve(["klart": klart]) }
            // på iPad måste rutan utgå från en punkt
            ruta.popoverPresentationController?.sourceView = vy.view
            ruta.popoverPresentationController?.sourceRect = CGRect(x: vy.view.bounds.midX, y: vy.view.bounds.midY, width: 0, height: 0)
            ruta.popoverPresentationController?.permittedArrowDirections = []
            vy.present(ruta, animated: true)
        }
    }
}
