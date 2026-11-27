package dailygrind.office;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("The office machines")
class OfficeTest {
    @Test
    @DisplayName("the receipt desk prints on the counter's basic printer")
    void receiptOnBasicPrinter() {
        assertEquals("printed receipt for latte", new ReceiptDesk(new BasicPrinter()).printReceipt("latte"));
    }

    @Test
    @DisplayName("the invoice archive scans on the office machine")
    void archiveScans() {
        assertEquals("scanned invoice 7", new InvoiceArchive(new OfficeMachine()).archive("invoice 7"));
    }

    @Test
    @DisplayName("the supplier desk faxes the bean order to the roaster")
    void supplierFaxes() {
        assertEquals(
                "faxed 20 kg of beans to 555-0142", new SupplierDesk(new OfficeMachine()).orderBeans("20 kg of beans"));
    }

    @Test
    @DisplayName("the office machine still prints, scans and faxes")
    void officeMachineDoesAll() {
        OfficeMachine office = new OfficeMachine();
        assertEquals("printed menu", office.print("menu"));
        assertEquals("scanned menu", office.scan("menu"));
        assertEquals("faxed menu to 555-0100", office.fax("menu", "555-0100"));
    }
}
