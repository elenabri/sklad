app.get('/wb/article-summary', async (req, res) => {

  try {

    const dateFrom = '2026-06-08';
    const dateTo = '2026-06-14';

    const response = await fetch(
      `https://statistics-api.wildberries.ru/api/v5/supplier/reportDetailByPeriod?dateFrom=${dateFrom}&dateTo=${dateTo}`,
      {
        headers: {
          Authorization: WB_TOKEN
        }
      }
    );

    const report = await response.json();

    if (!Array.isArray(report)) {
      return res.json(report);
    }

    const articles = {};

    for (const row of report) {

      const article = row.sa_name;

      if (!article) continue;

      if (!articles[article]) {

        articles[article] = {

          article,

          retail_amount: 0,
          ppvz_for_pay: 0,
          delivery_rub: 0

        };
      }

      articles[article].retail_amount +=
        Number(row.retail_amount || 0);

      articles[article].ppvz_for_pay +=
        Number(row.ppvz_for_pay || 0);

      articles[article].delivery_rub +=
        Number(row.delivery_rub || 0);
    }

    const result =
      Object.values(articles)
        .sort(
          (a, b) =>
            b.ppvz_for_pay -
            a.ppvz_for_pay
        );

    res.json({

      rows: result.length,

      totals: {

        retail_amount:
          result.reduce(
            (s, r) =>
              s + r.retail_amount,
            0
          ),

        ppvz_for_pay:
          result.reduce(
            (s, r) =>
              s + r.ppvz_for_pay,
            0
          ),

        delivery_rub:
          result.reduce(
            (s, r) =>
              s + r.delivery_rub,
            0
          )
      },

      result
    });

  } catch (e) {

    console.error(e);

    res.status(500).json({
      error: e.message
    });

  }

});