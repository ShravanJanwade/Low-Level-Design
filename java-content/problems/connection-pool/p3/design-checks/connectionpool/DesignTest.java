package connectionpool;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import connectionpool.db.FakeConnection;
import connectionpool.db.FakeDatabase;
import connectionpool.pool.ConnectionPool;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import java.util.concurrent.Semaphore;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class DesignTest {
    /** Test classes, and the classes nested in them, which these rules leave out. */
    private static final String TESTS = ".*Test(\\$.*)?";

    @Test
    @DisplayName("No class in connectionpool.pool names FakeConnection or FakeDatabase: the pool works with any ConnectionFactory")
    void poolKnowsOnlyTheInterfaces() {
        noClasses()
                .that().resideInAPackage("connectionpool.pool..")
                .and().haveNameNotMatching(TESTS)
                .should().dependOnClassesThat().belongToAnyOf(FakeConnection.class, FakeDatabase.class)
                .because("a real database plugs in through Connection and ConnectionFactory alone")
                .check(poolClasses());
    }

    @Test
    @DisplayName("ConnectionPool caps its connections with a java.util.concurrent.Semaphore")
    void capIsASemaphore() {
        boolean hasSemaphore = Arrays.stream(ConnectionPool.class.getDeclaredFields())
                .anyMatch(field -> field.getType() == Semaphore.class);
        assertTrue(hasSemaphore, "give ConnectionPool a Semaphore with one permit for each connection it may lend");
    }

    @Test
    @DisplayName("ConnectionPool keeps every field private")
    void fieldsArePrivate() {
        for (Field field : ConnectionPool.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only the pool may change who holds which connection");
        }
    }

    private static JavaClasses poolClasses() {
        return new ClassFileImporter().importPackages("connectionpool");
    }
}
