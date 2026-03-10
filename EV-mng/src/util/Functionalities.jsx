import { Html5Qrcode } from "html5-qrcode";

export const scanner = (scannerRef, qrCodeRegionId, onResult) => {
  if (!scannerRef?.current) return () => {};

  // store instance once (prevents duplicates in StrictMode)
  if (!scannerRef.current.__html5QrCode) {
    scannerRef.current.__html5QrCode = new Html5Qrcode(qrCodeRegionId);
  }

  const html5QrCode = scannerRef.current.__html5QrCode;
  let active = true;

  const start = async () => {
    try {
      if (html5QrCode.isScanning) return;

      await html5QrCode.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        async (decodedText) => {
          if (!active) return;
          
          onResult(decodedText);

          // stop after first scan
          try {
            if (html5QrCode.isScanning) await html5QrCode.stop();
          } catch (err) {
            console.log("stoping scan: "+err);
          }
        }
      );
    } catch (err) {
      console.log(err);
      if (active) onResult("");
    }
  };

  start();

  // ✅ cleanup for route change / auto close
  return async () => {
    active = false;
    try {
      if (html5QrCode.isScanning) await html5QrCode.stop();
    } catch (err) {
      console.log("stoping scan: "+err);
    }
    try {
      await html5QrCode.clear(); // important (removes video UI)
    } catch (err) {
      console.log("clearing scanner: "+err);
    }
  };
};
