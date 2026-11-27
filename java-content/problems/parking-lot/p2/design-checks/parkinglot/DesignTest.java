package parkinglot;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import parkinglot.service.ParkingLot;
import parkinglot.strategy.FeeStrategy;
import parkinglot.strategy.SpotAllocator;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("ParkingLot depends only on the strategy interfaces, never on a concrete strategy")
    void lotNamesOnlyTheInterfaces() {
        JavaClasses classes = new ClassFileImporter().importPackages("parkinglot");
        noClasses()
                .that().haveSimpleName("ParkingLot")
                .should().dependOnClassesThat().implement(SpotAllocator.class)
                .orShould().dependOnClassesThat().implement(FeeStrategy.class)
                .because("Main chooses the rules and injects them, so a new rule never edits ParkingLot")
                .check(classes);
    }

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
