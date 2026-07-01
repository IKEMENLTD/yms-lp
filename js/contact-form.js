/* ===================================================================
   Contact form → FormSubmit (AJAX)
   Submits via fetch so the visitor stays on the page and sees an
   inline success / error message instead of being redirected.
   The form's `action` holds the recipient email
   (https://formsubmit.co/<email>). We POST to the /ajax/ variant so
   the response comes back as JSON.
   NOTE: FormSubmit requires a one-time activation — the first time a
   submission is sent, a confirmation email is delivered to the
   recipient address; click its link once to start receiving messages.
=================================================================== */
(() => {
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  if (!form || !status) return;

  const btn = form.querySelector('.form-btn');
  const setStatus = (msg, type) => {
    status.textContent = msg;
    status.className = 'form-status' + (type ? ' is-' + type : '');
  };
  // turn https://formsubmit.co/<email> into https://formsubmit.co/ajax/<email>
  const ajaxUrl = form.action.replace(/formsubmit\.co\/(?!ajax\/)/, 'formsubmit.co/ajax/');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      setStatus('必須項目をご確認ください。', 'error');
      form.reportValidity();
      return;
    }

    btn.disabled = true;
    setStatus('送信中…', '');

    try {
      const res = await fetch(ajaxUrl, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && (data.success === 'true' || data.success === true)) {
        form.reset();
        setStatus('送信が完了しました。お問い合わせありがとうございます。担当者よりご連絡いたします。', 'success');
      } else {
        setStatus((data && data.message) || '送信に失敗しました。時間をおいて再度お試しください。', 'error');
      }
    } catch (err) {
      setStatus('通信エラーが発生しました。お手数ですが、メール・お電話でご連絡ください。', 'error');
    } finally {
      btn.disabled = false;
    }
  });
})();
