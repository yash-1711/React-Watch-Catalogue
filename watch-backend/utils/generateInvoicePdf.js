import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";

export const generateInvoicePDF = (invoice) => {
  const invoicesDir = path.join(process.cwd(), "invoices");

  if (!fs.existsSync(invoicesDir)) {
    fs.mkdirSync(invoicesDir);
  }

  const filePath = path.join(invoicesDir, `${invoice.invoiceNumber}.pdf`);

  const doc = new PDFDocument({ margin: 40, size: "A4" });
  doc.pipe(fs.createWriteStream(filePath));


  doc
    .fillColor("#111")
    .fontSize(22)
    .text("WATCH CATALOGUE", 50, 40);

  doc
    .fontSize(10)
    .fillColor("#555")
    .text("Premium Watches Store", 50, 65);

  doc
    .fontSize(10)
    .fillColor("#555")
    .text("www.watchcatalogue.com", 50, 80);

  /* Invoice title box */
  doc
    .rect(400, 40, 150, 40)
    .fill("#f3f4f6");

  doc
    .fillColor("#000")
    .fontSize(16)
    .text("INVOICE", 435, 52);

  doc.moveDown(4);


  const metaY = 130;

  doc.fontSize(11).fillColor("#000");

  doc.text(`Invoice No: ${invoice.invoiceNumber}`, 50, metaY);
  doc.text(
    `Invoice Date: ${new Date(invoice.createdAt).toDateString()}`,
    50,
    metaY + 15
  );

  doc.text(`Order ID: ${invoice.orderId}`, 330, metaY);
  doc.text(`Payment Status: Paid`, 330, metaY + 15);


  const addressY = metaY + 50;

  doc
    .rect(50, addressY, 250, 90)
    .stroke();

  doc.fontSize(11).text("BILL TO", 60, addressY + 8);

  doc.fontSize(10);
  doc.text(invoice.billingAddress.name, 60, addressY + 25);
  doc.text(invoice.billingAddress.addressLine1, 60, addressY + 40);

  if (invoice.billingAddress.addressLine2) {
    doc.text(invoice.billingAddress.addressLine2, 60, addressY + 55);
  }

  doc.text(
    `${invoice.billingAddress.city}, ${invoice.billingAddress.state} - ${invoice.billingAddress.pincode}`,
    60,
    addressY + 70
  );

  let tableY = addressY + 120;

  doc.fontSize(11).fillColor("#000");
  doc.text("Product", 50, tableY);
  doc.text("Qty", 300, tableY);
  doc.text("Price", 360, tableY);
  doc.text("Total", 460, tableY);

  doc
    .moveTo(50, tableY + 15)
    .lineTo(550, tableY + 15)
    .stroke();

  tableY += 25;

  invoice.items.forEach(item => {
    doc.fontSize(10);
    doc.text(item.name, 50, tableY, { width: 230 });
    doc.text(item.quantity, 310, tableY);
    doc.text(`₹${item.price}`, 360, tableY);
    doc.text(`₹${item.price * item.quantity}`, 460, tableY);

    tableY += 22;
  });

  tableY += 10;

  doc
    .rect(350, tableY, 200, 90)
    .stroke();

  doc.fontSize(10);
  doc.text(`Subtotal: ₹${invoice.subtotal}`, 360, tableY + 15);
  

  doc
    .fontSize(12)
    .fillColor("#000")
    .text(`Grand Total: ₹${invoice.totalAmount}`, 360, tableY + 60);

  doc
    .fontSize(9)
    .fillColor("#777")
    .text(
      "This is a system-generated invoice. No signature required.",
      50,
      760,
      { align: "center", width: 500 }
    );

  doc.end();

  return filePath;
};
