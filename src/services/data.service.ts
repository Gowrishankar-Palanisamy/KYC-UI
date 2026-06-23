import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { map, tap, filter } from 'rxjs/operators';

export interface User {
  id?: number;
  name: string;
  email: string;
  phone: string;
  panNumber: string;
  memberSince: string;
  password?: string;
  availableCredit?: number;
  creditLimit?: number;
  usedCredit?: number;
}

export interface CreditLimit {
  total: number;
  used: number;
  available: number;
  percentage: number;
}

export interface CardDetails {
  number: string;
  holderName: string;
  expiryDate: string;
  type: string;
}

export interface PaymentMethod {
  id: string;
  name: string;
  icon: string;
}

export interface InterestPayment {
  principal: number;
  rate: number;
  interestDue: number;
  dueDate: string;
  paymentMethods: PaymentMethod[];
}

export interface BankAccount {
  id: number;
  name: string;
  accountNumber: string;
  ifsc: string;
}

export interface DepositRequest {
  userId: number;
  principalAmount: number;
  interestRate: number;
  interestDue: number;
  currentMonth: string;
  dueDate: string;
}

export interface RechargeService {
  id: string;
  name: string;
  icon: string;
}

export interface Transaction {
  id: number;
  userId: number;
  transactionDate: string;
  description: string;
  type: string;
  amount: number;
  balance: number;
}

export interface WithdrawalSettings {
  minAmount: number;
  processingDays: string;
}

export interface AppData {
  user: User;
  creditLimit: CreditLimit;
  cardDetails: CardDetails;
  interestPayment: InterestPayment;
  bankAccounts: BankAccount[];
  rechargeServices: RechargeService[];
  transactions: Transaction[];
  withdrawalSettings: WithdrawalSettings;
}

export interface WithdrawRequest {
  userId: number;
  withdrawAmount: number;
  tenureMonths: number;
}

@Injectable({
  providedIn: 'root'
})
export class DataService {
  private dataSubject = new BehaviorSubject<AppData | null>(null);
  public data$ = this.dataSubject.asObservable();

  private apiUrl = 'https://localhost:7248/api/Auth';

  constructor(private http: HttpClient) {
    this.loadData();
  }

  register(user: User): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/register`,
      user
    );
  }

  login(email: string, password: string): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/login`,
      {
        email,
        password
      }
    );
  }

  getUserProfile(email: string): Observable<User> {
    return this.http.get<User>(
      `${this.apiUrl}/user/${email}`
    );
  }

  withdraw(request: WithdrawRequest): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/withdraw`,
      request
    );
  }

  getStatement(userId: number) {
    return this.http.get<any[]>(
      `${this.apiUrl}/statement/${userId}`
    );
  }

  getDepositDetails(userId: number): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/deposit-details/${userId}`
    );
  }

  payInterest(payload: any) {
    return this.http.post(
      `${this.apiUrl}/pay-interest`,
      payload
    );
  }

  private loadData(): void {
    this.http.get<AppData>('/assets/data.json').subscribe({
      next: (data) => {
        this.dataSubject.next(data);
      },
      error: (error) => {
        console.error('Error loading data:', error);
        // Provide default data to prevent blocking
        const defaultData: AppData = {
          user: { name: '', email: '', phone: '', panNumber: '', memberSince: '' },
          creditLimit: { total: 0, used: 0, available: 0, percentage: 0 },
          cardDetails: { number: '', holderName: '', expiryDate: '', type: '' },
          interestPayment: { principal: 0, rate: 0, interestDue: 0, dueDate: '', paymentMethods: [] },
          bankAccounts: [],
          rechargeServices: [],
          transactions: [],
          withdrawalSettings: { minAmount: 0, processingDays: '' }
        };
        this.dataSubject.next(defaultData);
      }
    });
  }

  getData(): Observable<AppData> {
    return this.data$.pipe(
      filter((data): data is AppData => data !== null)
    );
  }

  getUser(): Observable<User> {
    return this.getData().pipe(map(data => data.user));
  }

  getCreditLimit(): Observable<CreditLimit> {
    return this.getData().pipe(map(data => data.creditLimit));
  }

  getCardDetails(): Observable<CardDetails> {
    return this.getData().pipe(map(data => data.cardDetails));
  }

  getInterestPayment(): Observable<InterestPayment> {
    return this.getData().pipe(map(data => data.interestPayment));
  }

  getBankAccounts(): Observable<BankAccount[]> {
    return this.getData().pipe(map(data => data.bankAccounts));
  }

  getRechargeServices(): Observable<RechargeService[]> {
    return this.getData().pipe(map(data => data.rechargeServices));
  }

  getTransactions(): Observable<Transaction[]> {
    return this.getData().pipe(map(data => data.transactions));
  }

  getWithdrawalSettings(): Observable<WithdrawalSettings> {
    return this.getData().pipe(map(data => data.withdrawalSettings));
  }

  // Method to update credit limit after withdrawal
  updateCreditLimit(newUsed: number): void {
    const currentData = this.dataSubject.value;
    if (currentData) {
      currentData.creditLimit.used = newUsed;
      currentData.creditLimit.available = currentData.creditLimit.total - newUsed;
      currentData.creditLimit.percentage = (newUsed / currentData.creditLimit.total) * 100;
      this.dataSubject.next({ ...currentData });
    }
  }

  // Method to add a new transaction
  addTransaction(transaction: Transaction): void {
    const currentData = this.dataSubject.value;
    if (currentData) {
      currentData.transactions.unshift(transaction);
      this.dataSubject.next({ ...currentData });
    }
  }
}

