import express from "express";
import cors from "cors";
import nodemailer from "nodemailer";
import "dotenv/config";

const PORT = process.env.PORT || 5000;
const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN }));
app.use(express.json());

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_LOGIN,
    pass: process.env.EMAIL_APP_PASSWORD,
  },
});

app.post("/api/send-mail", async (req, res) => {
  const { name, phone, email, message } = req.body;

  if (!name || !phone) {
    return res
      .status(400)
      .json({ success: false, error: "Missing required fields" });
  }

  const htmlBody = `
    <h2>Новая заявка с сайта Isocom</h2>
    <p><b>Имя:</b> ${name}</p>
    <p><b>Телефон:</b> ${phone}</p>
    ${email ? `<p><b>Email:</b> ${email}</p>` : ""}
    ${message ? `<p><b>Сообщение:</b> ${message}</p>` : ""}
  `;

  try {
    await transporter.sendMail({
      from: `${process.env.EMAIL_LOGIN}`,
      to: process.env.EMAIL_TO,
      subject: "Новая заявка с сайта Isocom",
      html: htmlBody,
    });
    res.json({ success: true });
  } catch (err) {
    console.error("Mail error:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
