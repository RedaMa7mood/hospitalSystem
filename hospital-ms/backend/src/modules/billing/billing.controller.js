const svc = require('./billing.service');
const { sendSuccess } = require('../../utils/response');

const getAll = async (req, res, next) => {
  try {
    const { patient_id } = req.query;
    const bills = await svc.getAllBills({
      patientId: patient_id ? Number(patient_id) : undefined,
    });
    return sendSuccess(res, bills, 'Bills fetched.');
  } catch (err) { next(err); }
};

const getOne = async (req, res, next) => {
  try {
    const bill = await svc.getBillById(Number(req.params.id));
    return sendSuccess(res, bill, 'Bill fetched.');
  } catch (err) { next(err); }
};

const create = async (req, res, next) => {
  try {
    const bill = await svc.createBill(req.body);
    return sendSuccess(res, bill, 'Bill created.', 201);
  } catch (err) { next(err); }
};

const markPaid = async (req, res, next) => {
  try {
    const bill = await svc.markBillPaid(Number(req.params.id));
    return sendSuccess(res, bill, 'Bill marked as paid.');
  } catch (err) { next(err); }
};

const cancel = async (req, res, next) => {
  try {
    const bill = await svc.cancelBill(Number(req.params.id));
    return sendSuccess(res, bill, 'Bill cancelled.');
  } catch (err) { next(err); }
};

module.exports = { getAll, getOne, create, markPaid, cancel };
