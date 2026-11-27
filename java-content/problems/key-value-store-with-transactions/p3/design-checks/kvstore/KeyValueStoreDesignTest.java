package kvstore;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.fields;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import java.util.TreeMap;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class KeyValueStoreDesignTest {
    /** Test classes, and the classes nested in them, which these rules leave out. */
    private static final String TESTS = ".*Test(\\$.*)?";

    @Test
    @DisplayName("No class in kvstore has a public instance field")
    void noPublicFields() {
        fields().that().areDeclaredInClassesThat().resideInAPackage("kvstore..")
                .and().areDeclaredInClassesThat().haveNameNotMatching(TESTS)
                .and().areNotStatic()
                .should().notBePublic()
                .because("entries change only through the store's own methods")
                .allowEmptyShould(true)
                .check(storeClasses());
    }

    @Test
    @DisplayName("No class in kvstore copies a whole map: a transaction saves only what it changes")
    void transactionsSaveOnlyWhatChanges() {
        noClasses()
                .that().resideInAPackage("kvstore..")
                .and().haveNameNotMatching(TESTS)
                .should().callConstructor(HashMap.class, Map.class)
                .orShould().callConstructor(TreeMap.class, Map.class)
                .orShould().callMethod(Map.class, "copyOf", Map.class)
                .orShould().callMethod(HashMap.class, "clone")
                .because("copying the store on begin makes every transaction cost O(n)")
                .check(storeClasses());
    }

    @Test
    @DisplayName("No class in kvstore reads the system time itself: time comes from the Clock")
    void timeComesFromTheClock() {
        noClasses()
                .that().resideInAPackage("kvstore..")
                .and().haveNameNotMatching(TESTS)
                .should().callMethod(Instant.class, "now")
                .orShould().callMethod(System.class, "currentTimeMillis")
                .orShould().callMethod(System.class, "nanoTime")
                .because("tests move a manual clock forward instead of sleeping")
                .check(storeClasses());
    }

    private static JavaClasses storeClasses() {
        return new ClassFileImporter().importPackagesOf(KeyValueStore.class);
    }
}
