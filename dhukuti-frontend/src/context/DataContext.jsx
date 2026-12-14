import { createContext, useContext, useState } from 'react';
import {
  ACCOUNT_TYPES,
  COLLECTORS,
  INITIAL_AUDIT_LOGS,
  INITIAL_COLLECTION_ENTRIES,
  INITIAL_LOAN_APPLICATIONS,
  INITIAL_LOANS,
  INITIAL_MEMBERS,
  INITIAL_SAVING_ACCOUNTS,
  INITIAL_SETTINGS,
  INITIAL_TRANSACTIONS,
  LOAN_PRODUCTS,
  MONTHLY_CASHFLOW_6M,
} from '../data/seed';
import { todayDual } from '../lib/date';
import { round2 } from '../lib/money';
import { calculateEmiSchedule } from '../lib/emi';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [members, setMembers] = useState(INITIAL_MEMBERS);
  const [savingAccounts, setSavingAccounts] = useState(INITIAL_SAVING_ACCOUNTS);
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [collectionEntries, setCollectionEntries] = useState(INITIAL_COLLECTION_ENTRIES);
  const [loanApplications, setLoanApplications] = useState(INITIAL_LOAN_APPLICATIONS);
  const [loans, setLoans] = useState(INITIAL_LOANS);
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [toasts, setToasts] = useState([]);

  const addToast = (message, variant = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const appendAudit = (user, action, table, recordId, summary) => {
    const { bs, ad } = todayDual();
    const timeStr = new Date().toTimeString().slice(0, 5);
    setAuditLogs((prev) => [
      {
        id: prev.length ? prev[0].id + 1 : 1,
        user: user?.name || 'System',
        role: user?.role || 'system',
        action,
        table,
        recordId,
        summary,
        timestampBs: bs,
        timestampAd: `${ad} ${timeStr}`,
      },
      ...prev,
    ]);
  };

  const addMember = (payload, currentUser) => {
    const nextNum = members.length + 1;
    const memberNo = `DKT-${String(nextNum).padStart(4, '0')}`;
    const collector = COLLECTORS.find((c) => c.id === Number(payload.collectorId)) || COLLECTORS[0];
    const { bs, ad } = todayDual();
    const newMember = {
      id: members.length ? Math.max(...members.map((m) => m.id)) + 1 : 1,
      memberNo,
      name: payload.name,
      dobBs: payload.dobBs,
      dobAd: payload.dobAd,
      address: payload.address,
      phone: payload.phone,
      citizenshipNo: payload.citizenshipNo,
      collectorId: collector.id,
      collectorName: collector.name,
      joinedBs: bs,
      joinedAd: ad,
      status: 'active',
      nominee: {
        name: payload.nomineeName,
        relation: payload.nomineeRelation,
        phone: payload.nomineePhone || '',
      },
      shares: Number(payload.shares),
      shareAmount: Number(payload.shares) * 100,
      photoUrl: payload.photoUrl || '',
      monthsAsMember: 0,
      monthsWithDepositLast12: 0,
      onTimeEmis: 0,
      totalPastEmis: 0,
    };

    // Open a default Regular Saving account for the new member
    const nextAccId = savingAccounts.length ? Math.max(...savingAccounts.map((a) => a.id)) + 1 : 1;
    const newAccount = {
      id: nextAccId,
      accountNo: `SAV-REG-${String(nextNum).padStart(4, '0')}`,
      memberId: newMember.id,
      memberNo,
      memberName: newMember.name,
      accountTypeId: 1,
      accountTypeName: 'Regular Saving',
      interestRate: 6.0,
      balance: 0,
      openedBs: bs,
      openedAd: ad,
      status: 'active',
    };

    setMembers((prev) => [newMember, ...prev]);
    setSavingAccounts((prev) => [newAccount, ...prev]);
    appendAudit(currentUser, 'create', 'members', newMember.id, `Registered member ${memberNo} (${newMember.name})`);
    addToast(`Member ${memberNo} registered successfully.`);
    return newMember;
  };

  const recordTransaction = ({ accountId, type, amount, note, currentUser }) => {
    const acc = savingAccounts.find((a) => a.id === Number(accountId));
    if (!acc) return { ok: false, message: 'Account not found.' };
    const amt = round2(Number(amount));
    if (!(amt > 0)) return { ok: false, message: 'Amount must be greater than zero.' };

    const isDebit = type === 'withdrawal' || type === 'tax';
    if (isDebit && amt > acc.balance) {
      return {
        ok: false,
        message: `Insufficient balance. Available balance is Rs. ${acc.balance.toFixed(2)}.`,
      };
    }

    const newBalance = round2(isDebit ? acc.balance - amt : acc.balance + amt);
    const { bs, ad } = todayDual();
    const nextId = transactions.length ? Math.max(...transactions.map((t) => t.id)) + 1 : 1001;
    const receiptNo = `RCP-2083-${String(nextId - 900).padStart(4, '0')}`;

    const newTxn = {
      id: nextId,
      receiptNo,
      savingAccountId: acc.id,
      accountNo: acc.accountNo,
      memberId: acc.memberId,
      memberName: acc.memberName,
      type,
      amount: amt,
      balanceAfter: newBalance,
      bsDate: bs,
      adDate: ad,
      note: note || (type === 'deposit' ? 'Counter deposit' : 'Counter withdrawal'),
      createdBy: currentUser?.name || 'Staff',
    };

    setSavingAccounts((prev) =>
      prev.map((a) => (a.id === acc.id ? { ...a, balance: newBalance } : a))
    );
    setTransactions((prev) => [newTxn, ...prev]);
    appendAudit(
      currentUser,
      'create',
      'transactions',
      nextId,
      `${type} of Rs. ${amt.toFixed(2)} on ${acc.accountNo} (balance: ${newBalance.toFixed(2)})`
    );
    return { ok: true, transaction: newTxn };
  };

  const addCollectionEntry = ({ memberId, amount, currentUser }) => {
    const member = members.find((m) => m.id === Number(memberId));
    if (!member) return { ok: false, message: 'Member not found.' };
    const account =
      savingAccounts.find((a) => a.memberId === member.id && a.accountTypeId === 2) ||
      savingAccounts.find((a) => a.memberId === member.id);
    if (!account) return { ok: false, message: 'No active saving account for member.' };

    const { bs, ad } = todayDual();
    const nextId = collectionEntries.length ? Math.max(...collectionEntries.map((c) => c.id)) + 1 : 9001;
    const entry = {
      id: nextId,
      collectorId: currentUser?.collectorId || member.collectorId,
      collectorName: currentUser?.name || member.collectorName,
      memberId: member.id,
      memberNo: member.memberNo,
      memberName: member.name,
      savingAccountId: account.id,
      accountNo: account.accountNo,
      amount: round2(Number(amount)),
      collectedBs: bs,
      collectedAd: ad,
      status: 'pending',
    };
    setCollectionEntries((prev) => [entry, ...prev]);
    appendAudit(currentUser, 'create', 'collection_entries', nextId, `Collected Rs. ${entry.amount.toFixed(2)} from ${member.memberNo}`);
    addToast(`Saved collection of Rs. ${entry.amount.toFixed(2)} for ${member.name} (Pending reconciliation).`);
    return { ok: true, entry };
  };

  const reconcileCollectorEntries = (collectorId, currentUser) => {
    const pendingForCollector = collectionEntries.filter(
      (e) => e.collectorId === Number(collectorId) && e.status === 'pending'
    );
    if (pendingForCollector.length === 0) return;

    const { bs, ad } = todayDual();
    let nextTxnId = transactions.length ? Math.max(...transactions.map((t) => t.id)) + 1 : 1001;
    const newTxns = [];
    const balanceMap = new Map(savingAccounts.map((a) => [a.id, a.balance]));

    pendingForCollector.forEach((entry) => {
      const currentBal = balanceMap.get(entry.savingAccountId) ?? 0;
      const newBal = round2(currentBal + entry.amount);
      balanceMap.set(entry.savingAccountId, newBal);
      newTxns.unshift({
        id: nextTxnId,
        receiptNo: `RCP-2083-${String(nextTxnId - 900).padStart(4, '0')}`,
        savingAccountId: entry.savingAccountId,
        accountNo: entry.accountNo,
        memberId: entry.memberId,
        memberName: entry.memberName,
        type: 'deposit',
        amount: entry.amount,
        balanceAfter: newBal,
        bsDate: bs,
        adDate: ad,
        note: `Reconciled daily collection (${entry.collectorName})`,
        createdBy: currentUser?.name || 'Cashier',
      });
      nextTxnId += 1;
    });

    setSavingAccounts((prev) =>
      prev.map((a) => (balanceMap.has(a.id) ? { ...a, balance: balanceMap.get(a.id) } : a))
    );
    setTransactions((prev) => [...newTxns, ...prev]);
    setCollectionEntries((prev) =>
      prev.map((e) =>
        e.collectorId === Number(collectorId) && e.status === 'pending'
          ? { ...e, status: 'reconciled' }
          : e
      )
    );
    appendAudit(
      currentUser,
      'update',
      'collection_entries',
      collectorId,
      `Reconciled ${pendingForCollector.length} collection entries for collector #${collectorId}`
    );
    addToast(`Reconciled ${pendingForCollector.length} collection entries into transactions.`);
  };

  const submitLoanApplication = (appData, currentUser) => {
    const { bs, ad } = todayDual();
    const nextId = loanApplications.length ? Math.max(...loanApplications.map((l) => l.id)) + 1 : 501;
    const newApp = {
      ...appData,
      id: nextId,
      status: 'pending',
      appliedBs: bs,
      appliedAd: ad,
      remark: '',
    };
    setLoanApplications((prev) => [newApp, ...prev]);
    appendAudit(currentUser, 'create', 'loan_applications', nextId, `Submitted loan application #${nextId} for ${appData.memberNo} (score ${appData.score})`);
    addToast(`Loan application #${nextId} submitted for manager review.`);
    return newApp;
  };

  const decideLoanApplication = (appId, decision, remark, currentUser) => {
    const app = loanApplications.find((a) => a.id === Number(appId));
    if (!app) return;

    setLoanApplications((prev) =>
      prev.map((a) => (a.id === app.id ? { ...a, status: decision, remark } : a))
    );

    if (decision === 'approved') {
      const { bs, ad } = todayDual();
      const nextLoanId = loans.length ? Math.max(...loans.map((l) => l.id)) + 1 : 1;
      const loanNo = `LN-2083-${String(nextLoanId + 10).padStart(3, '0')}`;
      const { emi, schedule } = calculateEmiSchedule(app.amount, app.rate, app.tenure);
      const enrichedSchedule = schedule.map((row, i) => ({
        ...row,
        dueBs: `2083-${String(((8 + i) % 12) + 1).padStart(2, '0')}-15`,
        dueAd: ad,
        status: 'due',
      }));
      const newLoan = {
        id: nextLoanId,
        loanNo,
        memberId: app.memberId,
        memberNo: app.memberNo,
        memberName: app.memberName,
        productName: app.productName,
        principal: app.amount,
        rate: app.rate,
        tenure: app.tenure,
        penaltyRate: settings.defaultPenaltyRate,
        emi,
        outstanding: app.amount,
        disbursedBs: bs,
        disbursedAd: ad,
        daysOverdue: 0,
        overdueAmount: 0,
        penalty: 0,
        classification: 'Good',
        schedule: enrichedSchedule,
      };
      setLoans((prev) => [newLoan, ...prev]);
      appendAudit(currentUser, 'approve', 'loan_applications', app.id, `Approved ${loanNo} for ${app.memberNo}. Remark: ${remark || 'Approved'}`);
      addToast(`Loan ${loanNo} approved and EMI schedule generated.`);
    } else {
      appendAudit(currentUser, 'reject', 'loan_applications', app.id, `Rejected application #${app.id} for ${app.memberNo}. Remark: ${remark}`);
      addToast(`Loan application #${app.id} rejected.`, 'warning');
    }
  };

  return (
    <DataContext.Provider
      value={{
        members,
        savingAccounts,
        transactions,
        collectionEntries,
        loanApplications,
        loans,
        auditLogs,
        settings,
        setSettings,
        accountTypes: ACCOUNT_TYPES,
        loanProducts: LOAN_PRODUCTS,
        collectors: COLLECTORS,
        monthlyCashflow: MONTHLY_CASHFLOW_6M,
        toasts,
        addToast,
        dismissToast,
        addMember,
        recordTransaction,
        addCollectionEntry,
        reconcileCollectorEntries,
        submitLoanApplication,
        decideLoanApplication,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
