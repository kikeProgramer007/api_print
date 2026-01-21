const express = require("express");
const cors = require("cors");
const fs = require("fs");
const { exec } = require("child_process");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" })); // ⚠️ Aumenta si PDF es grande

  app.get("/", (req, res) => {
   res.send("Servicio de impresión PDF activo");
 });
  app.post("/print-pdf", async (req, res) => {
   try {
     const { pdfBase64, printerName } = req.body;

     if (!pdfBase64) {
       return res.status(400).json({ error: "pdfBase64 es requerido" });
     }

     // 1️⃣ Guardar PDF temporal
     const pdfPath = path.join(__dirname, "ticket.pdf");
     const pdfBuffer = Buffer.from(pdfBase64, "base64");
     fs.writeFileSync(pdfPath, pdfBuffer);

     // 2️⃣ Comando de impresión usando SumatraPDF
     const sumatraPath = `"C:\\Program Files\\SumatraPDF\\SumatraPDF.exe"`;
     const command = printerName
       ? `${sumatraPath} -print-to "${printerName}" -silent "${pdfPath}"`
       : `${sumatraPath} -print-to-default -silent "${pdfPath}"`;

     // 3️⃣ Ejecutar impresión
     exec(command, (error) => {
       if (error) {
         console.error(error);
         return res.status(500).json({ error: "Error al imprimir PDF" });
       }

       // 4️⃣ Opcional: borrar archivo temporal
       fs.unlinkSync(pdfPath);

       res.json({ ok: true });
     });

   } catch (error) {
     console.error(error);
     res.status(500).json({ error: error.message });
   }
 });


app.listen(process.env.PORT || 3000, () => {
  console.log("🖨️ Servicio PDF activo en http://localhost:3000");
});
