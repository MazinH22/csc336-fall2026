// This component uses the ZXing library to recognize food barcodes through the device camera.

import { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";

function BarcodeScanner({ onDetected, onClose }) {
    // Creates a reference to the video element used for the live camera feed.
    const videoRef = useRef(null);
    const [error, setError] = useState("");
    const [status, setStatus] = useState("Starting camera...");

    // Starts the barcode reader when the scanner opens and cleans it up when the component closes.
    useEffect(() => {
        const reader = new BrowserMultiFormatReader();

        let controls = null;
        let cancelled = false;
        let detected = false;

        // Requests camera permission and starts continuously searching for a barcode.
        async function startCamera() {
            try {
                if (!navigator.mediaDevices?.getUserMedia) {
                    throw new Error(
                        "Camera access requires HTTPS or localhost."
                    );
                }

                controls = await reader.decodeFromConstraints(
                    {
                        audio: false,
                        video: {
                            facingMode: {
                                ideal: "environment"
                            },
                            width: {
                                ideal: 1280
                            },
                            height: {
                                ideal: 720
                            }
                        }
                    },
                    videoRef.current,
                    (result, scanError, scanControls) => {
                        if (!result || cancelled || detected) {
                            return;
                        }

                        // Extracts the recognized barcode number from the scanning result.
                        const barcode = result.getText();

                        if (!/^\d{8,14}$/.test(barcode)) {
                            return;
                        }

                        // Prevents the same barcode from being processed multiple times.
                        detected = true;

                        scanControls.stop();

                        onDetected(barcode);
                    }
                );

                if (cancelled || detected) {
                    controls.stop();
                    return;
                }

                setStatus("Position the barcode inside the frame.");

            } catch (error) {
                if (!cancelled) {
                    setError(
                        "Unable to access the camera: " +
                        error.message
                    );
                }
            }
        }

        startCamera();

        return () => {
            cancelled = true;

            if (controls) {
                controls.stop();
            }
        };
    }, [onDetected]);

    return (
        <div className="scanner-overlay">
            <section className="scanner-modal">
                <div className="scanner-heading">
                    <h2>Scan Barcode</h2>

                    <button
                        type="button"
                        className="secondary-button"
                        onClick={onClose}
                    >
                        Close
                    </button>
                </div>

                {error ? (
                    <p className="error">{error}</p>
                ) : (
                    <>
                        <div className="camera-container">
                            <video
                                ref={videoRef}
                                autoPlay
                                muted
                                playsInline
                            />

                            <div className="scan-frame">
                                <div className="scan-line" />
                            </div>
                        </div>

                        <p className="scanner-status">
                            {status}
                        </p>
                    </>
                )}

                <p className="scanner-tip">
                    Hold the barcode steady in good lighting.
                    If scanning does not work, enter the
                    barcode number manually.
                </p>
            </section>
        </div>
    );
}

export default BarcodeScanner;
