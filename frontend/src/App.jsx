import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, AlertCircle, PlusCircle, Edit2, Trash2 } from "lucide-react";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const API_BASE = import.meta.env.VITE_API_BASE?.replace(/\/$/, "") || "http://localhost:9090";
const prettyDateTime = (d) => (d ? new Date(d).toLocaleString() : "—");
const EMPTY_FORM = {
    reference: "",
    fullName: "",
    email: "",
    phone: "",
    gender: "",
    photo_type: "",
    description: "",
    profilePictureUrl: "",
    totalPrice: "",
    advance: "",
};

export default function App() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [deleting, setDeleting] = useState(null);
    const [searchType, setSearchType] = useState("all");
    const [query, setQuery] = useState("");
    const [searching, setSearching] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    const resetForm = () => {
        setEditingId(null);
        setForm(EMPTY_FORM);
    };

    useEffect(() => {
        fetchAll();
    }, []);

    useEffect(() => {
        function handleClickOutside(e) {
            // Si on clique en dehors du dropdown → fermer
            if (!e.target.closest(".filter-dropdown")) {
                setDropdownOpen(false);
            }
        }

        document.addEventListener("click", handleClickOutside);
        return () => document.removeEventListener("click", handleClickOutside);
    }, []);


    async function fetchAll() {
        setLoading(true);
        setError("");
        try {
            const res = await fetch(`${API_BASE}/users`);
            const data = await res.json();
            setUsers(data);
        } catch {
            setError("⚠️ Impossible de charger les clients. Vérifiez le backend.");
        } finally {
            setLoading(false);
        }
    }

    function openCreate() {
        resetForm();
        setModalOpen(true);
    }

    async function openEdit(id) {
        try {
            const res = await fetch(`${API_BASE}/users/${id}`);
            const dto = await res.json();
            setEditingId(id);
            setForm(dto);
            setModalOpen(true);
        } catch {
            setError("⚠️ Impossible de charger ce client.");
        }
    }

    async function saveForm(e) {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!form.reference || !form.fullName || !form.email || !form.phone) {
            setError("Tous les champs obligatoires doivent être remplis.");
            return;
        }

        try {
            const method = editingId ? "PUT" : "POST";
            const url = editingId ? `${API_BASE}/users/${editingId}` : `${API_BASE}/users/add`;

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form)
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || "Erreur lors de la sauvegarde.");
            }

            await fetchAll();
            setModalOpen(false);
            setSuccess(editingId ? "Client modifié avec succès !" : "Client ajouté avec succès !");
            setTimeout(() => setSuccess(""), 2500);
            resetForm();
        } catch (err) {
            console.error(err);
            setError(err.message || "❌ Une erreur est survenue.");
        }
    }

    async function doDelete() {
        try {
            await fetch(`${API_BASE}/users/${deleting}`, { method: "DELETE" });
            await fetchAll();
            setDeleting(null);
            setSuccess("Client supprimé avec succès !");
            setTimeout(() => setSuccess(""), 2500);
        } catch {
            setError("Erreur lors de la suppression.");
        }
    }

    async function runSearch(e) {
        e?.preventDefault?.();
        setSearching(true);
        try {
            if (searchType === "all" || !query.trim()) {
                await fetchAll();
                return;
            }

            let url = `${API_BASE}/users`;
            if (searchType === "fullname") url += `/fullname/${encodeURIComponent(query)}`;
            if (searchType === "email") url += `/email/${encodeURIComponent(query)}`;
            if (searchType === "phone") url += `/phone/${encodeURIComponent(query)}`;

            const res = await fetch(url);
            if (!res.ok) throw new Error("Erreur API");
            const data = await res.json();
            setUsers(Array.isArray(data) ? data : [data]);
        } catch (err) {
            console.error(err);
            setUsers([]);
            setError("Aucun résultat trouvé.");
        } finally {
            setSearching(false);
        }
    }

    // =========================
    // Search
    // =========================

    const searchTimeoutRef = useRef(null);
    function handleSearchChange(value) {
        setQuery(value);
        if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

        if (value.trim() === "") {
            fetchAll();
        } else {
            searchTimeoutRef.current = setTimeout(() => {
                runSearch();
            }, 300);
        }
    }

    // =========================
    // Pagination
    // =========================
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 20;
    const totalPages = Math.ceil(users.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentUsers = users.slice(indexOfFirstItem, indexOfLastItem);

// =========================
// Imprimer le reçu (A4) avec le même style que downloadReceiptPDF
// =========================
    function printReceipt(data) {
        const today = new Date().toLocaleDateString("fr-MA");
        const fmt = (n) =>
            (Number(n) || 0).toLocaleString("fr-MA", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            });

        const total = Number(data.totalPrice || 0);
        const advance = Number(data.advance || 0);
        const rest = Math.max(0, total - advance);

        const w = window.open("", "_blank", "width=900,height=1100");

        w.document.write(`
  <html>
  <head>
    <meta charset="utf-8"/>
    <title>Reçu - Studio3 Photo</title>
    <style>
      @page { size: A4; margin: 0; }
      body {
        font-family: 'Helvetica', Arial, sans-serif;
        background: #fff;
        color: #111827;
        margin: 0;
        padding: 0;
      }
      .page {
        width: 210mm;
        height: 297mm;
        margin: 0 auto;
        position: relative;
      }

      /* ===== HEADER ===== */
      .header {
        height: 100px;
        background: linear-gradient(90deg, rgb(255,162,162), rgb(255,99,126));
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 40px;
      }
      .header img {
        height: 80px;
        width: auto;
      }
      .header-title {
        color: #fff;
        font-weight: bold;
        font-size: 18px;
        text-align: center;
        flex: 1;
      }
      .ref {
        background: #fff;
        color: rgb(255,99,126);
        font-weight: bold;
        border-radius: 999px;
        padding: 6px 18px;
        font-size: 13px;
      }

      /* ===== CONTENU ===== */
      .content {
        padding: 30px 40px;
      }
      p {
        margin: 4px 0;
      }
      .intro {
        font-size: 12px;
        color: #6b7280;
      }

      /* Bloc client */
      .client-box {
        border: 1px solid #e5e7eb;
        border-radius: 10px;
        margin-top: 14px;
        overflow: hidden;
      }
      .client-row {
        display: grid;
        grid-template-columns: 160px 1fr;
        padding: 10px 18px;
        font-size: 13px;
        align-items: center;
      }
      .client-row:nth-child(odd) {
        background: #f9fafb;
      }
      .label { font-weight: bold; color: #111827; }
      .value { color: #374151; }

      /* Bloc résumé */
      .summary-card {
        border: 1px solid #e5e7eb;
        border-radius: 10px;
        padding: 20px 28px;
        margin-top: 28px;
      }
      .summary-title {
        text-align: center;
        font-weight: bold;
        color: rgb(22,37,86);
        font-size: 14px;
        margin-bottom: 10px;
      }
      .summary-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 8px 0;
        border-bottom: 1px solid #f1f5f9;
        font-size: 13px;
      }
      .summary-row:last-child {
        border-bottom: none;
      }
      .summary-label {
        color: #374151;
        font-weight: 600;
      }
      .summary-value {
        font-weight: bold;
      }
      .summary-value.total { color: #111827; }
      .summary-value.advance { color: rgb(22,163,74); }
      .summary-value.rest { color: rgb(220,38,38); }

      /* ===== FOOTER ===== */
      .footer {
        position: absolute;
        bottom: 70px;
        left: 40px;
        right: 40px;
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
      }
      .left-footer {
        display: flex;
        align-items: flex-start;
      }
      .red-bar {
        width: 16px;
        height: 120px;
        background: rgb(224,0,26);
        border-radius: 4px;
        margin-right: 16px;
      }
      .contact {
        display: flex;
        flex-direction: column;
        gap: 6px;
        font-size: 12px;
        color: #374151;
      }
      .contact strong { color: #111827; }
      .qr {
        text-align: center;
        font-size: 10px;
        color: #6b7280;
      }
      .qr img {
        width: 80px;
        height: 80px;
        display: block;
        margin: 0 auto 6px;
        border-radius: 6px;
      }

      .copyright {
        position: absolute;
        bottom: 20px;
        width: 100%;
        text-align: center;
        color: #6b7280;
        font-size: 11px;
      }
    </style>
  </head>
  <body>
    <div class="page">

      <!-- HEADER -->
      <div class="header">
        <img src="${window.location.origin}/Studio3.png" alt="Studio3"/>
        <div class="header-title">Reçu de paiement</div>
        <div class="ref">Réf. ${data.reference || "—"}</div>
      </div>

      <!-- CONTENT -->
      <div class="content">
        <p>Bonjour <strong>${data.fullName || "—"}</strong>,</p>
        <p class="intro">Voici le récapitulatif de votre séance :</p>

        <!-- Bloc client -->
        <div class="client-box">
          <div class="client-row"><div class="label">Client</div><div class="value">${data.fullName || "—"}</div></div>
          <div class="client-row"><div class="label">Type de photo</div><div class="value">${data.photo_type || "—"}</div></div>
          <div class="client-row"><div class="label">Description</div><div class="value">${data.description || "—"}</div></div>
          <div class="client-row"><div class="label">Date</div><div class="value">${today}</div></div>
        </div>

        <!-- Bloc résumé -->
        <div class="summary-card">
          <div class="summary-title">Résumé de facturation</div>
          <div class="summary-row"><div class="summary-label">Montant total</div><div class="summary-value total">${fmt(total)} DH</div></div>
          <div class="summary-row"><div class="summary-label">Avance</div><div class="summary-value advance">${fmt(advance)} DH</div></div>
          <div class="summary-row"><div class="summary-label">Reste à payer</div><div class="summary-value rest">${fmt(rest)} DH</div></div>
        </div>
      </div>

      <!-- FOOTER -->
      <div class="footer">
        <div class="left-footer">
          <div class="red-bar"></div>
          <div class="contact">
            <strong>Contactez-nous :</strong>
            📞 06 60 09 01 01<br/>
            📷 studio3casa<br/>
            ✉️ studio3casa@gmail.com<br/>
            🏠 N°130, BD Oued Daoura Haj Fateh, Oulfa, Casablanca (en face Maroc Telecom)
          </div>
        </div>
        <div class="qr">
          <img src="${window.location.origin}/icons/qr_instagram.jpg" alt="QR Instagram"/>
          <div>Scannez ce code QR pour visiter<br/>notre page Instagram</div>
        </div>
      </div>

      <div class="copyright">
        Merci pour votre confiance — © 2025 Studio3 Photo
      </div>
    </div>

    <script>window.print();</script>
  </body>
  </html>
  `);

        w.document.close();
    }



// =========================
// Télécharger le reçu PDF (avec QR et coordonnées Studio3)
// =========================
    async function downloadReceiptPDF(data) {
        const [{ jsPDF }, autoTableModule] = await Promise.all([
            import("jspdf"),
            import("jspdf-autotable"),
        ]);
        const autoTable = autoTableModule.default;

        const doc = new jsPDF({ orientation: "p", unit: "pt", format: "a4" });
        const W = doc.internal.pageSize.getWidth();
        const H = doc.internal.pageSize.getHeight();

        const fmt = (n) =>
            (Number(n) || 0).toLocaleString("fr-MA", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            });

        const today = new Date().toLocaleDateString("fr-MA");
        const total = Number(data.totalPrice || 0);
        const advance = Number(data.advance || 0);
        const rest = Math.max(0, total - advance);

        // ======== HEADER Studio3 (dégradé rose-rouge) ========
        const gradientSteps = 50;
        const startColor = [255, 162, 162]; // Rose clair
        const endColor = [255, 99, 126];    // Rouge rosé
        const headerX = 0;
        const headerY = 0;
        const headerW = W;
        const headerH = 100;

// Dégradé linéaire horizontal
        for (let i = 0; i < gradientSteps; i++) {
            const t = i / (gradientSteps - 1);
            const r = Math.round(startColor[0] + (endColor[0] - startColor[0]) * t);
            const g = Math.round(startColor[1] + (endColor[1] - startColor[1]) * t);
            const b = Math.round(startColor[2] + (endColor[2] - startColor[2]) * t);
            const x = headerX + (headerW / gradientSteps) * i;
            doc.setFillColor(r, g, b);
            doc.rect(x, headerY, headerW / gradientSteps + 1, headerH, "F");
        }

// === Logo Studio3 (agrandi et centré verticalement) ===
        async function toDataURL(path) {
            const url = `${window.location.origin}${path}`;
            const response = await fetch(url);
            const blob = await response.blob();
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result);
                reader.onerror = reject;
                reader.readAsDataURL(blob);
            });
        }

        const logo = await toDataURL("/Studio3.png");

// 📏 Taille augmentée
        const logoWidth = 95;  // ✅ largeur augmentée (anciennement 60)
        const logoHeight = 80; // ✅ hauteur augmentée (anciennement 50)
        const logoX = 40;
        const logoY = (headerH - logoHeight) / 2; // ✅ centrage vertical automatique

        doc.addImage(logo, "PNG", logoX, logoY, logoWidth, logoHeight);

// === Texte principal centré en haut ===
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(16);
        doc.setFont("helvetica", "bold");
        doc.text("Reçu de paiement", W / 2, 45, { align: "center" });

// ======== PASTILLE RÉFÉRENCE ========
        const refText = `Réf. ${data.reference || "—"}`;
        const pillPaddingX = 14;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        const textWidth = doc.getTextWidth(refText);
        const pillWidth = textWidth + pillPaddingX * 2;
        const pillHeight = 28;
        const pillX = W - pillWidth - 40;
        const pillY = 38;

        doc.setDrawColor(255, 255, 255);
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(pillX, pillY, pillWidth, pillHeight, 14, 14, "FD");

        doc.setTextColor(255, 99, 126);
        doc.text(refText, pillX + pillPaddingX, pillY + pillHeight / 1.7);


        // ======== CORPS ========
        let y = 120;
        doc.setFontSize(12);
        doc.setTextColor(17, 24, 39);
        doc.text(`Bonjour ${data.fullName || "—"},`, 40, y);
        y += 22;
        doc.setFontSize(11);
        doc.setTextColor(107, 114, 128);
        doc.text("Voici le récapitulatif de votre séance :", 40, y);

        // ======== BLOC CLIENT AVEC LIGNES ========
        y += 20;
        const boxX = 32;
        const boxW = W - 64;
        doc.setDrawColor(229, 231, 235);
        doc.roundedRect(boxX, y, boxW, 160, 10, 10, "S");

        const col1 = boxX + 20;
        const col2 = boxX + 200;
        let currentY = y + 26;
        const lineH = 28;

        const rowBg = (fill) => {
            doc.setFillColor(fill ? 249 : 255, 250, 251);
            doc.rect(boxX + 1, currentY - 18, boxW - 2, lineH, "F");
        };

        const rows = [
            ["Client", data.fullName],
            ["Type de photo", data.photo_type],
            ["Description", data.description],
            ["Date", today],
        ];

        doc.setFontSize(11);
        rows.forEach(([label, value], i) => {
            rowBg(i % 2 === 0);
            doc.setFont("helvetica", "bold");
            doc.setTextColor(17, 24, 39);
            doc.text(label, col1, currentY);

            const separatorX = col2 - 20;
            doc.setDrawColor(202, 213, 226);
            doc.setLineWidth(0.5);
            doc.line(separatorX, currentY - 18, separatorX, currentY + 10);

            doc.setFont("helvetica", "normal");
            doc.setTextColor(55, 65, 81);
            const wrapped = doc.splitTextToSize(String(value || "—"), boxW - 200);
            doc.text(wrapped, col2, currentY);
            const textHeight = wrapped.length * 14;
            currentY += Math.max(lineH, textHeight + 6);

            if (i < rows.length - 1) {
                doc.setDrawColor(229, 231, 235);
                doc.setLineWidth(0.3);
                doc.line(boxX + 10, currentY - 10, boxX + boxW - 10, currentY - 10);
            }
        });
// ======== BLOC RÉSUMÉ DE FACTURATION (style carte propre et centrée) ========
        const startTableY = currentY + 30;
        const cardX = 32;
        const cardW = W - 64;
        const cardRadius = 10;
        const rowHeight = 28;

// === Dessiner le fond de la carte ===
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(cardX, startTableY, cardW, 130, cardRadius, cardRadius, "F");
        doc.setDrawColor(229, 231, 235);
        doc.roundedRect(cardX, startTableY, cardW, 130, cardRadius, cardRadius, "S");

// === Titre “Résumé de facturation” (centré et bleu foncé) ===
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.setTextColor(22, 37, 86); // ✅ couleur bleue foncée (rgb(22,37,86))
        doc.text("Résumé de facturation", W / 2, startTableY + 26, { align: "center" });

// === Lignes du tableau (texte gauche + montant droite sans fond coloré) ===
        const labels = ["Montant total", "Avance", "Reste à payer"];
        const values = [fmt(total), fmt(advance), fmt(rest)];
        const textColors = [
            [17, 24, 39],   // gris foncé (montant total)
            [22, 163, 74],  // vert (avance)
            [220, 38, 38],  // rouge (reste à payer)
        ];

        let yRow = startTableY + 55;
        for (let i = 0; i < labels.length; i++) {
            // Libellé (colonne gauche)
            doc.setFont("helvetica", "bold");
            doc.setFontSize(11);
            doc.setTextColor(55, 65, 81);
            doc.text(labels[i], cardX + 24, yRow);

            // Valeur (colonne droite, sans fond)
            const valueX = cardX + cardW - 40;
            doc.setFont("helvetica", "bold");
            doc.setTextColor(...textColors[i]);
            doc.text(`${values[i]} DH`, valueX, yRow, { align: "right" });

            yRow += rowHeight + 4;
        }


        // ======== COORDONNÉES + QR INSTAGRAM ========
        const footerY = H - 160;
        doc.setFillColor(224, 0, 26);
        doc.roundedRect(40, footerY - 10, 16, 120, 4, 4, "F");

        const [phoneIcon, instagramIcon, mailIcon, homeIcon, qrImg] = await Promise.all([
            toDataURL("/icons/phone.png"),
            toDataURL("/icons/instagram.png"),
            toDataURL("/icons/mail.png"),
            toDataURL("/icons/home.png"),
            toDataURL("/icons/qr_instagram.jpg")
        ]);

        doc.setFont("helvetica", "bold");
        doc.setTextColor(17, 24, 39);
        doc.text("Contactez-nous :", 70, footerY - 10);

        doc.setFont("helvetica", "normal");
        doc.setTextColor(55, 65, 81);

        let lineY = footerY + 10;
        const textX = 95;
        const iconX = 70;
        const iconSize = 14;

        // 📞 Téléphone
        doc.addImage(phoneIcon, "PNG", iconX, lineY - 10, iconSize, iconSize);
        doc.text("06 60 09 01 01", textX, lineY + 2);

        // 📷 Instagram
        lineY += 25;
        doc.addImage(instagramIcon, "PNG", iconX, lineY - 10, iconSize, iconSize);
        doc.text("studio3casa", textX, lineY + 2);

        // ✉️ Email
        lineY += 25;
        doc.addImage(mailIcon, "PNG", iconX, lineY - 10, iconSize, iconSize);
        doc.text("studio3casa@gmail.com", textX, lineY + 2);

        // 🏠 Adresse
        lineY += 25;
        doc.addImage(homeIcon, "PNG", iconX, lineY - 10, iconSize, iconSize);
        doc.text(
            "N°130, BD Oued Daoura Haj Fateh, Oulfa, Casablanca (en face Maroc Telecom)",
            textX,
            lineY + 2,
            { maxWidth: 300 }
        );

// === QR CODE INSTAGRAM + texte explicatif ===
        const qrSize = 80;
        const qrX = W - qrSize - 40;
        const qrY = footerY - 10;

// Ajout du QR
        doc.addImage(qrImg, "JPEG", qrX, qrY, qrSize, qrSize);

// Texte explicatif sur deux lignes
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(107, 114, 128);

//  texte prédécoupé en tableau
        const qrText = [
            "Scannez ce code QR pour visiter",
            "notre page Instagram"
        ];
        doc.text(qrText, qrX + qrSize / 2, qrY + qrSize + 14, { align: "center" });

        // === COPYRIGHT ===
        doc.setFontSize(9);
        doc.setTextColor(107, 114, 128);
        doc.text("Merci pour votre confiance — © 2025 Studio3 Photo", W / 2, H - 24, {
            align: "center",
        });

        const baseName = data.reference || data.fullName || `client_${data.id || ""}`;
        doc.save(`recu_${baseName}.pdf`);
    }



    // =========================
        // formateur DH
    // =========================
    const fmtDH = (n) =>
        `${(Number(n) || 0).toLocaleString("fr-MA", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}\u00A0DH`;


    // =========================
    //exportToExcel
    // =========================
    function exportToExcel() {
        if (!users || users.length === 0) {
            setError("⚠️ Aucun client à exporter !");
            return;
        }

        const data = users.map(u => ({
            "Référence": u.reference,
            "Nom complet": u.fullName,
            "Email": u.email,
            "Téléphone": u.phone,
            "Genre": u.gender || "—",
            "Type de photo": u.photo_type || "—",
            "Description": u.description || "—",
            "Prix total (DH)": Number(u.totalPrice || 0).toFixed(2),
            "Avance (DH)": Number(u.advance || 0).toFixed(2),
            "Reste (DH)": (Number(u.totalPrice || 0) - Number(u.advance || 0)).toFixed(2),
            "Créé le": prettyDateTime(u.createdAt)
        }));

        const ws = XLSX.utils.json_to_sheet(data);

        // ✅ Largeurs calibrées par colonne (harmonisées)
        const colWidths = [
            { wch: 12 },  // Référence
            { wch: 22 },  // Nom complet
            { wch: 26 },  // Email
            { wch: 14 },  // Téléphone
            { wch: 10 },  // Genre
            { wch: 14 },  // Type de photo
            { wch: 45 },  // Description (plus large)
            { wch: 14 },  // Prix total
            { wch: 12 },  // Avance
            { wch: 12 },  // Reste
            { wch: 22 }   // Créé le
        ];
        ws["!cols"] = colWidths;

        // ✅ Style de l’en-tête : vert Tailwind + centré + gras
        const range = XLSX.utils.decode_range(ws["!ref"]);
        for (let C = range.s.c; C <= range.e.c; C++) {
            const cell = ws[XLSX.utils.encode_cell({ r: 0, c: C })];
            if (cell) {
                cell.s = {
                    fill: { fgColor: { rgb: "10B981" } }, // Vert #10b981
                    font: { bold: true, color: { rgb: "FFFFFF" }, sz: 12 },
                    alignment: { horizontal: "center", vertical: "center", wrapText: true },
                    border: {
                        top: { style: "thin", color: { rgb: "E5E7EB" } },
                        bottom: { style: "thin", color: { rgb: "E5E7EB" } },
                        left: { style: "thin", color: { rgb: "E5E7EB" } },
                        right: { style: "thin", color: { rgb: "E5E7EB" } },
                    }
                };
            }
        }

        // ✅ Centrer chiffres & ajuster texte multi-ligne
        for (let R = 1; R <= range.e.r; R++) {
            for (let C = 0; C <= range.e.c; C++) {
                const cell = ws[XLSX.utils.encode_cell({ r: R, c: C })];
                if (cell) {
                    cell.s = {
                        alignment: {
                            vertical: "center",
                            horizontal: [7, 8, 9].includes(C) ? "right" : "left", // colonnes montants alignées à droite
                            wrapText: true
                        },
                        font: { sz: 11, color: { rgb: "111827" } },
                    };
                }
            }
        }

        // ✅ Hauteur par défaut
        ws["!rows"] = data.map(() => ({ hpt: 24 })); // 24 points de hauteur par ligne

        // ✅ Génération du fichier
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Clients");

        const excelBuffer = XLSX.write(wb, {
            bookType: "xlsx",
            type: "array",
            cellStyles: true,
        });

        const blob = new Blob([excelBuffer], {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        });

        saveAs(blob, "clients.xlsx");
    }


    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-50 via-white to-gray-100 text-gray-800">
            {/* ---------------------------------------------header--------------------------------------------- */}
            <header className="sticky top-0 z-50  shadow-md bg-rose-300">
                <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
                    <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <img src="/Studio3.png" alt="logo" className="w-26 h-16 rounded-xl"/>

                    </h1>
                    <div className="flex gap-2">
                    <button
                            onClick={openCreate}
                            className="cursor-pointer inline-flex items-center gap-1 bg-green-500 text-white px-4 py-2 rounded-xl hover:bg-green-800 transition"
                        >
                            <PlusCircle className="w-4 h-4"/> Ajouter
                        </button>

                        <button
                            onClick={exportToExcel}
                            className="cursor-pointer inline-flex items-center gap-1 bg-yellow-500 text-white px-4 py-2 rounded-xl hover:bg-yellow-600 transition"
                        >
                            📊 Excel
                        </button>

                        <button
                            onClick={fetchAll}
                            className="cursor-pointer px-4 py-2 bg-indigo-200 rounded-xl hover:bg-indigo-300"
                        >
                            Actualiser
                        </button>
                    </div>

                </div>
            </header>

            {/* max-w-7xl */}
            <main className="flex-1  mx-auto p-6 mt-8 sm:mt-12">
                {success && (
                    <div
                        className="mb-4 flex items-center gap-2 rounded-xl bg-green-50 border border-green-300 p-3 text-green-700 text-sm">
                        <CheckCircle className="w-4 h-4"/> {success}
                    </div>
                )}
                {error && (
                    <div
                        className="mb-4 flex items-center gap-2 rounded-xl bg-red-50 border border-red-300 p-3 text-red-700 text-sm">
                        <AlertCircle className="w-4 h-4"/> {error}
                    </div>
                )}

                {/* ---------------------------------------------Champ de recherche--------------------------------------------- */}
                <form onSubmit={runSearch} className="mb-6 flex flex-col sm:flex-row items-center gap-3 justify-center">
                    <div
                        className="relative filter-dropdown"
                        onMouseEnter={() => setDropdownOpen(true)}
                    >
                        <div
                            className="flex items-center gap-2 bg-gradient-to-r from-emerald-400 to-teal-500 text-white font-medium px-4 py-2 rounded-lg shadow-md cursor-pointer select-none"
                        >
    <span>
      {{
          all: "Tous",
          fullname: "Nom complet",
          email: "Email",
          phone: "Téléphone"
      }[searchType] || "Filtrer"}
    </span>

                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className={`w-4 h-4 transition-transform ${dropdownOpen ? "rotate-180" : ""}`}
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/>
                            </svg>
                        </div>

                        {dropdownOpen && (
                            <div
                                className="absolute mt-2 w-48 bg-white border border-gray-200 shadow-lg rounded-lg overflow-hidden z-50 animate-fade"
                            >
                                {[
                                    {value: "all", label: "Tous"},
                                    {value: "fullname", label: "Nom complet"},
                                    {value: "email", label: "Email"},
                                    {value: "phone", label: "Téléphone"}
                                ].map((opt) => (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => {
                                            setSearchType(opt.value);
                                            setDropdownOpen(false);
                                        }}
                                        className={`block w-full text-left px-4 py-2 text-sm hover:bg-emerald-50 transition ${
                                            searchType === opt.value ? "text-emerald-600 font-semibold" : "text-gray-700"
                                        }`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>


                    <div className="relative w-64 sm:w-72 md:w-140 ">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-500">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24"
                               stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M21 21l-4.35-4.35M10 18a8 8 0 100-16 8 8 0 000 16z"/>
                          </svg>
                        </span>
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => handleSearchChange(e.target.value)}
                            placeholder="Rechercher un client..."
                            className="w-full pl-12 pr-10 py-3 border border-green-300 rounded-lg shadow-md text-gray-700 placeholder-gray-400 outline-none focus:ring-2 focus:ring-teal-500 transition-all duration-300"
                        />
                    </div>
                </form>

                {/* ------------------------------ Tableau avec pagination stylée ------------------------------ */}
                <div>
                    <table className="w-full text-sm">
                        <thead className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b border-gray-200">
                        <tr className="text-left text-gray-700 font-semibold">
                            <th className="p-4">Référence</th>
                            <th className="p-4">Nom complet</th>
                            <th className="p-4">Email</th>
                            <th className="p-4">Téléphone</th>
                            <th className="p-4">Genre</th>
                            <th className="p-4">Type photo</th>
                            <th className="p-4">Description</th>
                            <th className="p-4">Prix total</th>
                            <th className="p-4">Avance</th>
                            <th className="p-4">Reste</th>
                            <th className="p-4">Créé le</th>
                            <th className="p-4 w-[260px] ">Actions</th>
                        </tr>
                        </thead>
                        <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={10} className="text-center p-8 text-gray-500">
                                    Chargement...
                                </td>
                            </tr>
                        ) : users.length === 0 ? (
                            <tr>
                                <td colSpan={10} className="text-center p-8 text-gray-400">
                                    Aucun client trouvé.
                                </td>
                            </tr>
                        ) : (
                            currentUsers.map((u, i) => {
                                const total = Number(u.totalPrice || 0);
                                const advance = Number(u.advance || 0);
                                const reste = total - advance;
                                return (
                                    <tr
                                        key={u.id}
                                        className={`border-t transition-all duration-200 ${
                                            i % 2 === 0 ? "bg-gray-50/50" : "bg-white"
                                        } hover:bg-emerald-50/40`}
                                    >
                                        <td className="p-4 font-mono text-xs text-gray-700">{u.reference}</td>
                                        <td className="p-4 flex items-center gap-3">
                                            {u.profilePictureUrl ? (
                                                <img src={u.profilePictureUrl} alt="avatar"
                                                     className="w-9 h-9 rounded-full object-cover shadow-sm"/>
                                            ) : (
                                                <div
                                                    className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-600 font-semibold grid place-items-center text-xs">
                                                    {u.fullName?.[0]?.toUpperCase() || "?"}
                                                </div>
                                            )}
                                            <div>
                                                <div className="font-semibold text-gray-800">{u.fullName}</div>
                                                <div className="text-xs text-gray-400">ID: {u.id}</div>
                                            </div>
                                        </td>
                                        <td className="p-4 text-gray-700">{u.email}</td>
                                        <td className="p-4">{u.phone}</td>
                                        <td className="p-4">{u.gender || "—"}</td>
                                        <td className="p-4">{u.photo_type || "—"}</td>
                                        <td className="p-4 max-w-[200px] break-words whitespace-pre-wrap text-gray-700">
                                            {u.description || "—"}
                                        </td>


                                        <td className="p-4 text-right font-medium text-blue-600">{fmtDH(total)}</td>
                                        <td className="p-4 text-right font-medium text-green-600">{fmtDH(advance)}</td>
                                        <td className={`p-4 text-right font-semibold ${reste > 0 ? "text-red-600" : "text-green-600"}`}>{fmtDH(reste)}</td>
                                        <td className="p-4 whitespace-nowrap text-gray-600">{prettyDateTime(u.createdAt)}</td>

                                        <td className="p-4">
                                            <div className="flex flex-wrap gap-2">
                                                <button onClick={() => openEdit(u.id)}
                                                        className="cursor-pointer flex items-center gap-1 bg-blue-500 text-white rounded-xl px-3 py-1.5 hover:bg-blue-700">
                                                    <Edit2 className="w-4 h-4"/>
                                                    <span className="hidden sm:block">Modifier</span>
                                                </button>

                                                <button onClick={() => setDeleting(u.id)}
                                                        className="cursor-pointer flex items-center gap-1 bg-red-500 text-white rounded-xl px-3 py-1.5 hover:bg-red-700">
                                                    <Trash2 className="w-4 h-4"/>
                                                    <span className="hidden sm:block">Supprimer</span>
                                                </button>

                                                <button onClick={() => printReceipt(u)}
                                                        className="cursor-pointer flex items-center gap-1 bg-emerald-600 text-white rounded-lg px-3 py-1.5 hover:bg-emerald-700 shadow-sm transition">
                                                    🖨️ Imprimer
                                                </button>

                                                <button
                                                    onClick={() => downloadReceiptPDF(u)}
                                                    className="cursor-pointer flex items-center gap-1 bg-indigo-600 text-white rounded-lg px-3 py-1.5 hover:bg-indigo-700 shadow-sm transition"
                                                >
                                                    📄 PDF
                                                </button>

                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                        </tbody>
                    </table>

                    {/* ------------------------------ Pagination ------------------------------ */}
                    {users.length > 0 && (
                        <div className="flex items-center justify-between border-t border-gray-200 bg-gray-50 px-6 py-3 text-sm">

                            {/* Affichage */}
                            <p className="text-gray-600">
                                Page <span className="font-semibold">{currentPage}</span> sur <span className="font-semibold">{totalPages}</span>
                            </p>

                            {/* Pagination */}
                            <div className="flex items-center gap-1">

                                {/* ← Précédent */}
                                <button
                                    disabled={currentPage === 1}
                                    onClick={() => setCurrentPage((p) => p - 1)}
                                    className={`cursor-pointer px-3 py-1 rounded-lg border text-sm font-medium transition ${
                                        currentPage === 1
                                            ? "text-gray-400 border-gray-200 bg-gray-100 cursor-not-allowed"
                                            : "text-emerald-600 border-emerald-300 hover:bg-emerald-50"
                                    }`}
                                >
                                    ←
                                </button>

                                {/* Numéros des pages */}
                                {Array.from({ length: totalPages }, (_, i) => i + 1)
                                    .slice(
                                        Math.max(0, currentPage - 3),
                                        Math.min(totalPages, currentPage + 2)
                                    )
                                    .map((page) => (
                                        <button
                                            key={page}
                                            onClick={() => setCurrentPage(page)}
                                            className={`px-3 py-1 rounded-lg border text-sm font-medium cursor-pointer transition ${
                                                currentPage === page
                                                    ? "bg-emerald-600 text-white border-emerald-600"   /* ✅ Page active */
                                                    : "text-emerald-600 border-emerald-300 hover:bg-emerald-50"
                                            }`}
                                        >
                                            {page}
                                        </button>
                                    ))}

                                {/* → Suivant */}
                                <button
                                    disabled={currentPage === totalPages}
                                    onClick={() => setCurrentPage((p) => p + 1)}
                                    className={`cursor-pointer px-3 py-1 rounded-lg border text-sm font-medium transition ${
                                        currentPage === totalPages
                                            ? "text-gray-400 border-gray-200 bg-gray-100 cursor-not-allowed"
                                            : "text-emerald-600 border-emerald-300 hover:bg-emerald-50"
                                    }`}
                                >
                                    →
                                </button>

                            </div>
                        </div>
                    )}

                </div>
            </main>

            {/* ------------------------------------Formulaires d'ajout / modification-------------------------------------- */}
            <AnimatePresence>
                {modalOpen && (
                    <motion.div className="fixed inset-0 bg-black/40 grid place-items-center z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <motion.div
                            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-emerald-300 scrollbar-track-gray-100"
                            initial={{ y: 40, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: 20, opacity: 0 }}
                        >
                            <h2 className="text-2xl font-bold mb-6 text-center text-teal-600">{editingId ? "Modifier le client" : "Ajouter un nouveau client"}</h2>
                            <form onSubmit={saveForm} className="bg-white rounded-2xl shadow-md p-6 flex flex-col gap-4 w-full">
                                {Object.entries({
                                    Référence: "reference",
                                    "Nom complet": "fullName",
                                    Email: "email",
                                    Téléphone: "phone",
                                    "Type de photo": "photo_type",
                                    Description: "description",
                                    Prixtotal: "totalPrice",
                                    Avance: "advance",
                                    Genre: "gender",

                                }).map(([label, field]) => (
                                    <div key={field}>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                                        {field === "gender" ? (
                                            <select
                                                value={form[field]}
                                                onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                                            >
                                                <option value="">-- Choisir un genre --</option>
                                                <option value="Homme">Homme</option>
                                                <option value="Femme">Femme</option>
                                            </select>
                                        ) : field === "totalPrice" || field === "advance" ? (
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={form[field]}
                                                onChange={(e) => setForm({ ...form, [field]: parseFloat(e.target.value) || 0 })}
                                                className="w-full border border-green-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                                            />
                                        ) : field === "description" ? (
                                                <div className="mb-6">

                                                    <textarea
                                                        rows={4}
                                                        maxLength={250}
                                                        value={form[field]}
                                                        onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                                                        className={`w-full border px-4 py-3 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                                                            form[field].length > 240 ? "border-red-500" : "border-gray-300"
                                                        }`}

                                                    />
                                                    <div className="flex justify-between mt-1">
                                                        {form[field].length > 240 ? (
                                                            <p className="text-red-500 text-sm">Limite presque atteinte !</p>
                                                        ) : (
                                                            <p className="text-gray-400 text-sm">Max. 250 caractères</p>
                                                        )}
                                                        <p
                                                            className={`text-sm ${
                                                                form[field].length > 240 ? "text-red-500" : "text-gray-400"
                                                            }`}
                                                        >
                                                            {form[field].length}/250
                                                        </p>
                                                    </div>
                                                </div>
                                            ) :
                                            (
                                            <input
                                                value={form[field]}
                                                onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                                                className="w-full border border-green-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                                            />
                                        )}
                                    </div>
                                ))}

                                {/* Zone du reçu */}
                                <div className="mt-4 bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                                    <div className="flex flex-col gap-1 text-sm text-gray-700">
                                        <p>Total : <span className="font-medium">{form.totalPrice || 0} DH</span></p>
                                        <p>Avance : <span className="font-medium text-blue-600">{form.advance || 0} DH</span></p>
                                        <p>
                                            Reste :{" "}
                                            <span className="font-medium text-red-600">{(form.totalPrice || 0) - (form.advance || 0)} DH</span>
                                        </p>
                                    </div>
                                </div>

                                <div className=" mt-4 flex flex-col sm:flex-row justify-center gap-3">
                                    <button type="button" onClick={() => setModalOpen(false)} className="cursor-pointer bg-red-200 px-4 py-2 rounded-xl hover:bg-red-300">
                                        Annuler
                                    </button>
                                    <button type="submit" className="cursor-pointer w-full sm:w-auto px-6 py-2 rounded-lg bg-emerald-400 text-white hover:bg-emerald-300 transition">
                                        {editingId ? "Modifier " : "Ajouter "}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* -----------------------------------Confirmation de suppression------------------------------------- */}
            <AnimatePresence>
                {deleting && (
                    <motion.div className="fixed inset-0 bg-black/40 grid place-items-center z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <motion.div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md" initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.98 }}>
                            <h3 className="text-2xl font-bold mb-6 text-center text-teal-600">Confirmation</h3>
                            <p className="text-sm text-red-600 mb-4">Voulez-vous vraiment supprimer ce client ? Cette action est irréversible.</p>
                            <div className="flex justify-end gap-2">
                                <button onClick={() => setDeleting(null)} className="cursor-pointer bg-red-100 px-4 py-2 rounded-xl hover:bg-red-200">
                                    Annuler
                                </button>
                                <button onClick={doDelete} className="cursor-pointer bg-red-600 text-white px-4 py-2 rounded-xl hover:bg-red-700">
                                    Supprimer
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ----------------------------------footer------------------------------------ */}
            <footer className="mt-auto">
                <div className="bg-gradient-to-r from-red-500 to-rose-600">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6">
                        <div className="flex items-center justify-center py-4 text-white">
                            <p className="text-xs sm:text-sm">
                                © {new Date().getFullYear()} <span className="font-semibold">Studio3 Photo</span>
                            </p>
                        </div>
                    </div>
                </div>
            </footer>

            <style>{`
        .input { @apply w-full h-10 rounded-xl border px-3 text-sm focus:ring-2 focus:ring-black/20 outline-none; }
      `}</style>
        </div>
    );
}
