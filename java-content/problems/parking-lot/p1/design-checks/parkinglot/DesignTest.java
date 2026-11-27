package parkinglot;

import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import parkinglot.service.ParkingLot;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("ParkingLot keeps every field private")
    void fieldsArePrivate() {
        for (Field field : ParkingLot.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only ParkingLot may change who is parked where");
        }
    }
}
