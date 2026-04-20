const repo = require('./billing.repository');

const getAllBills = async ({ patientId } = {}) => repo.findAll({ patientId });

const getBillById = async (id) => {
  const bill = await repo.findById(id);
  if (!bill) {
    const err = new Error('Bill not found.');
    err.statusCode = 404;
    throw err;
  }
  return bill;
};

const createBill = async (data) => repo.create(data);

const markBillPaid = async (id) => {
  const bill = await getBillById(id);
  if (bill.status === 'paid') {
    const err = new Error('Bill is already marked as paid.');
    err.statusCode = 400;
    throw err;
  }
  return repo.updateStatus(id, 'paid');
};

const cancelBill = async (id) => {
  const bill = await getBillById(id);
  if (bill.status === 'cancelled') {
    const err = new Error('Bill is already cancelled.');
    err.statusCode = 400;
    throw err;
  }
  return repo.updateStatus(id, 'cancelled');
};

module.exports = { getAllBills, getBillById, createBill, markBillPaid, cancelBill };
