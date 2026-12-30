/* Dienste für den Verbindungsaufbau. Bei anderen Adressen auch die Content-Security-Policy in index.html anpassen.
   peer:       Vermittlung der Direktverbindung. {} = kostenloser PeerJS-Dienst (0.peerjs.com).
   vermittler: MQTT-Broker über wss. Ersatzweg, wenn keine Direktverbindung zustande kommt. null = aus.
               Alles, was hier durchläuft, ist mit dem Sitzungspasswort verschlüsselt. */
window.Konfig = { peer: {}, vermittler: 'wss://broker.emqx.io:8084/mqtt' };
