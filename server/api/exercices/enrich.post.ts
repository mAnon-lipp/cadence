if (action === 'update' && id && data) {
    const rows = sheet.getDataRange().getValues();
    const idIndex = headers.indexOf('id');
    let matched = 0;

    for (let r = 1; r < rows.length; r++) {
      if (String(rows[r][idIndex]).trim() === String(id).trim()) {
        headers.forEach((h, c) => {
          if (data[h] !== undefined) {
            const val = Array.isArray(data[h]) ? JSON.stringify(data[h]) : data[h];
            sheet.getRange(r + 1, c + 1).setValue(val);
          }
        });
        matched++;
        break;
      }
    }
    return ContentService.createTextOutput(JSON.stringify({ ok: true, matched: matched }))
      .setMimeType(ContentService.MimeType.JSON);
  }