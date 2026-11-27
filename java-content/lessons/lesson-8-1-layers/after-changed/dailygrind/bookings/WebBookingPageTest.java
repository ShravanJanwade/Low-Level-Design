package dailygrind.bookings;

import static org.junit.jupiter.api.Assertions.assertEquals;

import dailygrind.bookings.model.Table;
import dailygrind.bookings.repository.InMemoryBookingRepository;
import dailygrind.bookings.service.BookingService;
import dailygrind.bookings.strategy.LargePartyDeposit;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("The website's booking page")
class WebBookingPageTest {
    @Test
    @DisplayName("the website words its own answer")
    void websiteAnswer() {
        List<Table> tables = List.of(new Table(1, 2), new Table(2, 4), new Table(3, 6));
        BookingService service = new BookingService(tables, new InMemoryBookingRepository(), new LargePartyDeposit());
        WebBookingPage page = new WebBookingPage(service);

        assertEquals("Table 3 is yours, Sam. Your reference is B-1.", page.submit("Sam", 6));
    }
}
