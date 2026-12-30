/* =========================================
   MYQR - QR GENERATOR
========================================= */

// DOM ELEMENTS
const qrText = document.getElementById("qrText");
const qrColor = document.getElementById("qrColor");
const qrBackground = document.getElementById("qrBackground");
const qrType = document.getElementById("qrType");

const dotStyle = document.getElementById("dotStyle");
const cornerStyle = document.getElementById("cornerStyle");
const qrSize = document.getElementById("qrSize");
const qrTemplate = document.getElementById("qrTemplate");

const logoText = document.getElementById("logoText");
const logoUpload = document.getElementById("logoUpload");
const removeLogoBtn = document.getElementById("removeLogoBtn");

const qrResult = document.getElementById("qrResult");
const generateBtn = document.getElementById("generateBtn");
const downloadBtn = document.getElementById("downloadBtn");

const message = document.getElementById("message");
const previewText = document.getElementById("previewText");
const downloadFormat = document.getElementById("downloadFormat");

let currentQR = null;
let uploadedLogo = null;

// MESSAGE
function showMessage(text, color = "#43876a") {
    if (!message) return;
    message.textContent = text;
    message.style.color = color;
}

// QR DATA VALIDATION
function getQRData(text, type) {
    if (type === "whatsapp") {
        const number = text.replace(/[\s+\-()]/g, "");

        if (!/^\d{8,15}$/.test(number)) {
            throw new Error("Enter valid WhatsApp number with country code.");
        }

        return "https://wa.me/" + number;
    }

    if (type === "phone") {
        const number = text.replace(/[\s\-()]/g, "");

        if (!/^\+?\d{8,15}$/.test(number)) {
            throw new Error("Enter valid phone number.");
        }

        return "tel:" + number;
    }

    if (type === "email") {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
            throw new Error("Enter valid email address.");
        }

        return "mailto:" + text;
    }

    return text;
}

// CREATE TEXT LOGO
function createTextLogo(name) {
    const safeName = name
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");

    const svg = `
    <svg xmlns="http://www.w3.org/2000/svg"
         width="160" height="160" viewBox="0 0 160 160">
        <rect width="160" height="160" rx="28" fill="#ffffff"/>
        <text x="80" y="85"
              text-anchor="middle"
              dominant-baseline="middle"
              font-family="Arial"
              font-size="42"
              font-weight="bold"
              fill="#26374A">${safeName}</text>
    </svg>`;

    return "data:image/svg+xml;base64," +
        btoa(unescape(encodeURIComponent(svg)));
}

// GET CENTER BRANDING
function getBranding() {
    if (uploadedLogo) return uploadedLogo;

    const name = logoText.value.trim();
    return name ? createTextLogo(name) : "";
}

// LOGO UPLOAD
logoUpload.addEventListener("change", function () {
    const file = logoUpload.files[0];

    if (!file) return;

    const allowedTypes = [
        "image/png",
        "image/jpeg",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
        showMessage("Please select PNG, JPG or WebP.", "#dc5555");
        logoUpload.value = "";
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        showMessage("Logo size must be below 2 MB.", "#dc5555");
        logoUpload.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = function (event) {
        uploadedLogo = event.target.result;
        logoText.value = "";

        showMessage(
            "Logo uploaded successfully. Generate QR to apply it.",
            "#43876a"
        );
    };

    reader.onerror = function () {
        showMessage("Unable to read image.", "#dc5555");
    };

    reader.readAsDataURL(file);
});

// REMOVE LOGO
removeLogoBtn.addEventListener("click", function () {
    uploadedLogo = null;
    logoUpload.value = "";
    logoText.value = "";

    if (currentQR) generateQR();

    showMessage("Center branding removed.", "#43876a");
});

// GENERATE QR CODE
function generateQR() {
    const text = qrText.value.trim();

    if (!text) {
        showMessage("Please enter your information!", "#dc5555");
        return;
    }

    if (typeof QRCodeStyling === "undefined") {
        showMessage("QR library failed to load.", "#dc5555");
        return;
    }

    let qrData;

    try {
        qrData = getQRData(text, qrType.value);
    } catch (error) {
        showMessage(error.message, "#dc5555");
        return;
    }

    const color = qrColor.value;
    const background = qrBackground.value;
    const size = Number(qrSize.value);
    const branding = getBranding();

    qrResult.innerHTML = "";

    try {
        currentQR = new QRCodeStyling({
            width: size,
            height: size,
            type: "canvas",
            data: qrData,
            margin: 15,

            qrOptions: {
                errorCorrectionLevel: "H"
            },

            image: branding || undefined,

            imageOptions: {
                hideBackgroundDots: true,
                imageSize: 0.22,
                margin: 5,
                crossOrigin: "anonymous"
            },

            dotsOptions: {
                color: color,
                type: dotStyle.value
            },

            backgroundOptions: {
                color: background
            },

            cornersSquareOptions: {
                color: color,
                type: cornerStyle.value
            },

            cornersDotOptions: {
                color: color,
                type: "dot"
            }
        });

        currentQR.append(qrResult);

        showMessage("Custom QR generated successfully!", "#43876a");

        previewText.textContent = "Your branded QR code is ready.";
        downloadBtn.disabled = false;

    } catch (error) {
        console.error("QR Generation Error:", error);

        currentQR = null;

        showMessage("Unable to generate QR code.", "#dc5555");
        downloadBtn.disabled = true;
    }
}

// GENERATE BUTTON
generateBtn.addEventListener("click", generateQR);

// DOWNLOAD QR CODE
downloadBtn.addEventListener("click", function () {
    if (!currentQR) return;

    currentQR.download({
        name: "MyQR",
        extension: downloadFormat.value
    });
});

// UPDATE QR DESIGN
function updateQRDesign() {
    if (!currentQR) return;

    currentQR.update({
        width: Number(qrSize.value),
        height: Number(qrSize.value),

        dotsOptions: {
            color: qrColor.value,
            type: dotStyle.value
        },

        backgroundOptions: {
            color: qrBackground.value
        },

        cornersSquareOptions: {
            color: qrColor.value,
            type: cornerStyle.value
        },

        cornersDotOptions: {
            color: qrColor.value,
            type: "dot"
        }
    });
}

// DESIGN EVENTS
qrColor.addEventListener("input", updateQRDesign);
qrBackground.addEventListener("input", updateQRDesign);
dotStyle.addEventListener("change", updateQRDesign);
cornerStyle.addEventListener("change", updateQRDesign);
qrSize.addEventListener("change", updateQRDesign);

qrText.addEventListener("input", function () {
    message.textContent = "";
});

// DESIGN TEMPLATES
const templates = {
    default: {
        foreground: "#111111",
        background: "#ffffff",
        dots: "square",
        corners: "square"
    },

    ocean: {
        foreground: "#245B83",
        background: "#F0F7FA",
        dots: "rounded",
        corners: "extra-rounded"
    },

    forest: {
        foreground: "#285943",
        background: "#F1F6F1",
        dots: "classy",
        corners: "extra-rounded"
    },

    royal: {
        foreground: "#554477",
        background: "#F5F1FA",
        dots: "dots",
        corners: "dot"
    },

    minimal: {
        foreground: "#41464D",
        background: "#FFFFFF",
        dots: "square",
        corners: "square"
    },

    sunset: {
        foreground: "#A44F37",
        background: "#FFF5EE",
        dots: "rounded",
        corners: "extra-rounded"
    }
};

// APPLY TEMPLATE
qrTemplate.addEventListener("change", function () {
    const selected = templates[qrTemplate.value];

    if (!selected) return;

    qrColor.value = selected.foreground;
    qrBackground.value = selected.background;
    dotStyle.value = selected.dots;
    cornerStyle.value = selected.corners;

    updateQRDesign();
});

// MYQR INTRO ANIMATION
window.addEventListener("load", function () {
    const introScreen = document.getElementById("introScreen");

    setTimeout(function () {
        if (introScreen) {
            introScreen.remove();
        }
    }, 5500);
});
