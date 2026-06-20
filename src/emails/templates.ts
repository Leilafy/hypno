interface EmailParams {
  name: string;
  eventName: string;
  eventDate: string;
  venue: string;
  guestCount: number;
  ticketCode: string;
  checkInUrl: string;
}

export function getTicketEmailHtml(lang: string, params: EmailParams): { subject: string; html: string } {
  const { name, eventName, eventDate, venue, guestCount, ticketCode, checkInUrl } = params;
  
  const subjects: Record<string, string> = {
    tr: `Biletiniz Onaylandı! - ${eventName}`,
    en: `Your Ticket is Approved! - ${eventName}`,
    ru: `Ваш билет подтвержден! - ${eventName}`
  };

  const subject = subjects[lang] || subjects['tr'];

  const content = {
    tr: {
      congrats: 'TEBRİKLER!',
      subtitle: 'HYPNO EVENT WHITELIST BAŞVURUNUZ ONAYLANDI.',
      intro: `Merhaba <strong>${name}</strong>, yaptığınız whitelist başvurusu onaylanmıştır. Etkinliğe katılım biletiniz aşağıdadır:`,
      eventDetails: 'Etkinlik Detayları',
      event: 'Etkinlik',
      date: 'Tarih',
      venue: 'Mekan',
      guests: 'Ekstra Davetli',
      code: 'Bilet Kodu',
      instruction: 'Lütfen kapıda bu QR kodu cihazınızdan görevliye okutunuz. Bu bilet tek girişliktir.',
      viewStatus: 'Bilet Durumunu Sorgula',
      footer: 'HYPNO EVENT • Premium Electronic Music Community • Antalya'
    },
    en: {
      congrats: 'CONGRATULATIONS!',
      subtitle: 'YOUR HYPNO EVENT WHITELIST APPLICATION IS APPROVED.',
      intro: `Hello <strong>${name}</strong>, your whitelist application has been approved. Below is your event entry ticket:`,
      eventDetails: 'Event Details',
      event: 'Event',
      date: 'Date',
      venue: 'Venue',
      guests: 'Extra Guests',
      code: 'Ticket Code',
      instruction: 'Please display this QR code to the staff at the entrance. This ticket is for single-use only.',
      viewStatus: 'Check Ticket Status',
      footer: 'HYPNO EVENT • Premium Electronic Music Community • Antalya'
    },
    ru: {
      congrats: 'ПОЗДРАВЛЯЕМ!',
      subtitle: 'ВАША ЗАЯВКА В ВАЙТЛИСТ HYPNO EVENT ОДОБРЕНА.',
      intro: `Здравствуйте, <strong>${name}</strong>! Ваша заявка в вайтлист была успешно одобрена. Ваш входной билет:`,
      eventDetails: 'Детали события',
      event: 'Событие',
      date: 'Дата',
      venue: 'Место проведения',
      guests: 'Дополнительные гости',
      code: 'Код билета',
      instruction: 'Пожалуйста, предъявите этот QR-код сотруднику на входе. Билет является одноразовым.',
      viewStatus: 'Проверить статус билета',
      footer: 'HYPNO EVENT • Premium Electronic Music Community • Antalya'
    }
  };

  const t = content[lang as 'tr' | 'en' | 'ru'] || content['tr'];

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${subject}</title>
      <style>
        body {
          background-color: #050505;
          color: #ffffff;
          font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
          margin: 0;
          padding: 0;
          -webkit-text-size-adjust: none;
          -ms-text-size-adjust: none;
        }
        .wrapper {
          width: 100%;
          background-color: #050505;
          padding: 40px 0;
        }
        .container {
          max-width: 600px;
          margin: 0 auto;
          background-color: #0a0a0a;
          border: 1px solid #FF1E1E;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 0 20px rgba(255, 30, 30, 0.15);
        }
        .header {
          background: linear-gradient(135deg, #0f0c1b, #050505);
          padding: 30px;
          text-align: center;
          border-bottom: 1px solid #1a1a1a;
        }
        .header h1 {
          font-size: 28px;
          margin: 0 0 10px 0;
          letter-spacing: 4px;
          color: #FF1E1E;
          font-weight: bold;
        }
        .header p {
          font-size: 11px;
          color: #a0a0a0;
          margin: 0;
          letter-spacing: 2px;
        }
        .content {
          padding: 30px;
        }
        .intro {
          font-size: 15px;
          line-height: 1.6;
          color: #d0d0d0;
          margin-bottom: 25px;
        }
        .ticket-box {
          border: 1px dashed #333333;
          border-radius: 8px;
          padding: 20px;
          background-color: #0c0c0e;
          margin-bottom: 25px;
        }
        .ticket-box h2 {
          font-size: 16px;
          color: #FF1E1E;
          margin-top: 0;
          margin-bottom: 15px;
          border-bottom: 1px solid #222222;
          padding-bottom: 8px;
          text-transform: uppercase;
        }
        .detail-row {
          margin: 8px 0;
          font-size: 14px;
        }
        .detail-label {
          color: #808080;
          width: 140px;
          display: inline-block;
        }
        .detail-val {
          color: #ffffff;
          font-weight: bold;
        }
        .qr-section {
          text-align: center;
          padding: 20px;
          background-color: #050505;
          border-radius: 8px;
          margin-bottom: 25px;
        }
        .qr-image {
          width: 200px;
          height: 200px;
          border: 4px solid #ffffff;
          display: inline-block;
        }
        .qr-instruction {
          font-size: 13px;
          color: #a0a0a0;
          line-height: 1.5;
          margin-top: 15px;
        }
        .btn-wrapper {
          text-align: center;
          margin: 30px 0;
        }
        .btn {
          background-color: #FF1E1E;
          color: #ffffff;
          text-decoration: none;
          padding: 12px 25px;
          border-radius: 6px;
          font-weight: bold;
          font-size: 14px;
          display: inline-block;
          letter-spacing: 1px;
        }
        .footer {
          background-color: #030303;
          padding: 20px;
          text-align: center;
          font-size: 11px;
          color: #505050;
          border-top: 1px solid #111111;
          letter-spacing: 1px;
        }
      </style>
    </head>
    <body>
      <div class="wrapper">
        <div class="container">
          <div class="header">
            <h1>${t.congrats}</h1>
            <p>${t.subtitle}</p>
          </div>
          <div class="content">
            <div class="intro">
              ${t.intro}
            </div>
            
            <div class="ticket-box">
              <h2>${t.eventDetails}</h2>
              <div class="detail-row">
                <span class="detail-label">${t.event}:</span>
                <span class="detail-val">${eventName}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">${t.date}:</span>
                <span class="detail-val">${eventDate}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">${t.venue}:</span>
                <span class="detail-val">${venue}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">${t.guests}:</span>
                <span class="detail-val">+${guestCount}</span>
              </div>
              <div class="detail-row" style="margin-top: 15px;">
                <span class="detail-label">${t.code}:</span>
                <span class="detail-val" style="color: #FF1E1E; font-family: monospace; font-size: 16px;">${ticketCode}</span>
              </div>
            </div>

            <div class="qr-section">
              <img src="cid:qrcode" alt="QR Code Ticket" class="qr-image" />
              <div class="qr-instruction">
                ${t.instruction}
              </div>
            </div>

            <div class="btn-wrapper">
              <a href="${checkInUrl}" class="btn" target="_blank">${t.viewStatus}</a>
            </div>
          </div>
          <div class="footer">
            ${t.footer}
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  return { subject, html };
}
