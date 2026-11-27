package dailygrind.office;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("The office machines, hidden cases")
class OfficeHiddenTest {
    @Test
    @DisplayName("the receipt desk works with the office machine too")
    void receiptOnOfficeMachine() {
        assertEquals("printed receipt for mocha", new ReceiptDesk(new OfficeMachine()).printReceipt("mocha"));
    }

    @Test
    @DisplayName("one office machine can serve all three desks")
    void oneMachineThreeDesks() {
        OfficeMachine office = new OfficeMachine();
        assertEquals("printed receipt for tea", new ReceiptDesk(office).printReceipt("tea"));
        assertEquals("scanned invoice 8", new InvoiceArchive(office).archive("invoice 8"));
        assertEquals("faxed 5 kg of decaf to 555-0142", new SupplierDesk(office).orderBeans("5 kg of decaf"));
    }

    @Test
    @DisplayName("the basic printer prints whatever it is given")
    void basicPrinterPrints() {
        assertEquals("printed specials board", new BasicPrinter().print("specials board"));
    }

    @Test
    @DisplayName("the supplier desk always faxes the roaster's number")
    void roasterNumber() {
        assertTrue(new SupplierDesk(new OfficeMachine()).orderBeans("cups").endsWith(" to 555-0142"));
    }
}
