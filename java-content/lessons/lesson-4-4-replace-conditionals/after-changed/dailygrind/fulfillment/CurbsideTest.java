package dailygrind.fulfillment;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Curbside pickup")
class CurbsideTest {
    @Test
    @DisplayName("curbside adds a one-dollar fee")
    void fee() {
        assertEquals(100, new Curbside().feeCents(450));
    }

    @Test
    @DisplayName("curbside takes 10 minutes")
    void wait10() {
        assertEquals(10, new Curbside().prepMinutes());
    }

    @Test
    @DisplayName("a curbside ticket says curbside")
    void label() {
        assertEquals("Curbside", new Curbside().label());
    }

    @Test
    @DisplayName("the code CURBSIDE builds a Curbside")
    void fromCode() {
        assertInstanceOf(Curbside.class, Fulfillments.fromCode("CURBSIDE"));
    }
}
