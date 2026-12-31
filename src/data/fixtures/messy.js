// A deliberately broken file: every row has a different thing wrong with it.
export default {
  note: 'A deliberately broken file, to show what the page does with bad input.',
  company: 'Sahyadri Precision Components and Assemblies Private Limited',
  filings: [
    { id: 'M1', form: 'Incorporation', filed: '2015-04-02', financial_year: null, directors: ['A. Person', 'B. Person'], capital_inr: 100000 },
    { id: 'M2', form: 'Accounts', filed: '2016-10-01', financial_year: '2015-16', unit: 'rupees', revenue: '1,20,000', profit: -4000 },
    { id: 'M3', form: 'Accounts', filed: '31-02-2017', financial_year: '2016-17', unit: 'lakhs', revenue: 12.4, profit: 1.1 },
    { id: 'M4', form: 'Accounts', filed: '2017-10-20', financial_year: '2016-17', unit: 'thousand', revenue: 1240, profit: 110 },
    { id: 'M5', form: 'Accounts', filed: '2018-11-02', financial_year: '2017-18', unit: 'lakhs', revenue: 18.2, profit: null },
    { id: 'M6', form: '', filed: '2019-01-01' },
    { id: 'M7', form: 'Accounts', filed: '2019-10-30', financial_year: '2018-19', unit: 'lakhs', revenue: 22.5, profit: 2.2 },
    { id: 'M8', form: 'Accounts', filed: '2019-10-30', financial_year: '2018-19', unit: 'lakhs', revenue: 22.5, profit: 2.2 },
    { id: 'M9', form: 'Accounts', filed: '2021-06-15', financial_year: '2019-20', unit: 'lakhs', revenue: 0.31, profit: -0.02 },
    { id: 'M10', form: 'Accounts', filed: '2021-10-30', financial_year: '2020-21', unit: 'lakhs', revenue: 31, profit: 3.4 },
    { id: 'M11', form: 'Accounts', filed: '2022-10-28', financial_year: '2021-22', unit: 'lakhs', revenue: 44.6, profit: 4.1 },
    null,
  ],
};
