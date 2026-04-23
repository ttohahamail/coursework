import nodemailer from 'nodemailer';
import SMTPTransport from 'nodemailer/lib/smtp-transport';

class MailService {
    private transporter: nodemailer.Transporter;
    constructor() {
        const options: SMTPTransport.Options = {
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT),
            secure: false,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASSWORD,
            },
            tls: {
                rejectUnauthorized: false,
            },
        };

        this.transporter = nodemailer.createTransport(options);
    }

    async sendActivationMail(to: string, link: string, message: string,) {
        const info = await this.transporter.sendMail({
            from: process.env.SMTP_USER,
            to,
            subject: `${message} на ${process.env.API_URL}`,
            text: 'This message was sent using Ethereal.',
            html: `
                <div>
                    <h2>Для активации перейдите по ссылке</h2>
                    <a href="${link}">${link}</a>
                </div>
                `,
        });
    }

}

export default new MailService();
