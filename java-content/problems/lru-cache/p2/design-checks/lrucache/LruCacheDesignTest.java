package lrucache;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.fields;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.LinkedList;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class LruCacheDesignTest {
    /** Test classes, and the classes nested in them, which these rules leave out. */
    private static final String TESTS = ".*Test(\\$.*)?";

    @Test
    @DisplayName("No class in lrucache uses LinkedHashMap or LinkedList: it builds its own list")
    void buildsItsOwnList() {
        noClasses()
                .that().resideInAPackage("lrucache..")
                .and().haveNameNotMatching(TESTS)
                .should().dependOnClassesThat().areAssignableTo(LinkedHashMap.class)
                .orShould().dependOnClassesThat().areAssignableTo(LinkedList.class)
                .because("LinkedHashMap already is an LRU list, and LinkedList hides its nodes,"
                        + " so removing one from the middle takes O(n)")
                .check(cacheClasses());
    }

    @Test
    @DisplayName("No class in lrucache has a public instance field")
    void noPublicFields() {
        fields().that().areDeclaredInClassesThat().resideInAPackage("lrucache..")
                .and().areDeclaredInClassesThat().haveNameNotMatching(TESTS)
                .and().areNotStatic()
                .should().notBePublic()
                .because("the nodes and the list belong to the cache, and callers use its methods")
                .allowEmptyShould(true)
                .check(cacheClasses());
    }

    @Test
    @DisplayName("No class in lrucache reads the system time itself: the time comes from the Clock")
    void timeComesFromTheClock() {
        noClasses()
                .that().resideInAPackage("lrucache..")
                .and().haveNameNotMatching(TESTS)
                .should().callMethod(Instant.class, "now")
                .orShould().callMethod(System.class, "currentTimeMillis")
                .orShould().callMethod(System.class, "nanoTime")
                .because("tests move a fake clock forward instead of sleeping")
                .check(cacheClasses());
    }

    private static JavaClasses cacheClasses() {
        return new ClassFileImporter().importPackagesOf(LruCache.class);
    }
}
