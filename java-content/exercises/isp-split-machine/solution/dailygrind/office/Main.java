package dailygrind.office;

/** A morning in the office: a receipt at the counter, an invoice filed, beans ordered. */
public class Main {
    public static void main(String[] args) {
        OfficeMachine office = new OfficeMachine();
        BasicPrinter counter = new BasicPrinter();

        System.out.println(new ReceiptDesk(counter).printReceipt("latte"));
        System.out.println(new InvoiceArchive(office).archive("invoice 7"));
        System.out.println(new SupplierDesk(office).orderBeans("20 kg of beans"));
    }
}
