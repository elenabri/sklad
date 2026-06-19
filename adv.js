const express = require('express');
const axios = require('axios');
const fs = require('fs');

const app = express();
const ExcelJS = require('exceljs');

app.get('/wb/advert-costs3', async (req, res) => {
  try {
    const updNum = 302194679;

    const response = await fetch(
      'https://advert-api.wildberries.ru/adv/v1/upd?from=2026-06-07&to=2026-06-14',
      {
        headers: {
          Authorization: WB_TOKEN
        }
      }
    );

    const data = await response.json();


    const rows = data.filter(
      x => Number(x.updNum) === updNum
    );

    const campaigns = {};

    for (const row of rows) {
      const campName = row.campName;

      if (!campaigns[campName]) {
        campaigns[campName] = {
          campName,
          advertId: row.advertId,
          spend: 0
        };
      }

      campaigns[campName].spend += Number(row.updSum || 0);
    }

    const result = Object.values(campaigns)
      .sort((a, b) => b.spend - a.spend);

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Campaigns');

    sheet.columns = [
      { header: 'Кампания', key: 'campName', width: 50 },
      { header: 'Advert ID', key: 'advertId', width: 15 },
      { header: 'Расход', key: 'spend', width: 15 }
    ];

    result.forEach(row => {
      sheet.addRow(row);
    });

    sheet.addRow([]);

    sheet.addRow({
      campName: 'ИТОГО',
      spend: result.reduce((sum, x) => sum + x.spend, 0)
    });

    const fileName = `advert-costs-${updNum}.xlsx`;

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );

    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${fileName}"`
    );

    await workbook.xlsx.write(res);

    res.end();

  } catch (e) {
    console.error(e);
    res.status(500).json({
      error: e.message
    });
  }
});

app.listen(3000, () => {
    console.log('Server started: http://localhost:3000');
}); 
