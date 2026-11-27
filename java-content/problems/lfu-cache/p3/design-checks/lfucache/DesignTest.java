package lfucache;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.fields;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.util.PriorityQueue;
import java.util.TreeMap;
import java.util.TreeSet;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class DesignTest {
    /** Test classes, and the classes nested in them, which these rules leave out. */
    private static final String TESTS = ".*Test(\\$.*)?";

    @Test
    @DisplayName("No class in lfucache uses TreeMap, TreeSet or PriorityQueue, so eviction stays O(1)")
    void noSortedStructures() {
        noClasses()
                .that().resideInAPackage("lfucache..")
                .and().haveNameNotMatching(TESTS)
                .should().dependOnClassesThat().areAssignableTo(TreeMap.class)
                .orShould().dependOnClassesThat().areAssignableTo(TreeSet.class)
                .orShould().dependOnClassesThat().areAssignableTo(PriorityQueue.class)
                .because("they keep keys sorted at O(log n) per change, and buckets with a lowest count need O(1)")
                .check(cacheClasses());
    }

    @Test
    @DisplayName("No class in lfucache has a public instance field")
    void noPublicFields() {
        fields().that().areDeclaredInClassesThat().resideInAPackage("lfucache..")
                .and().areDeclaredInClassesThat().haveNameNotMatching(TESTS)
                .and().areNotStatic()
                .should().notBePublic()
                .because("the values and the counts belong to the cache and its policy, and callers use their methods")
                .allowEmptyShould(true)
                .check(cacheClasses());
    }

    @Test
    @DisplayName("LfuCache leaves the use counts to LfuPolicy")
    void cacheAsksThePolicy() {
        classes()
                .that().haveSimpleName("LfuCache")
                .should().dependOnClassesThat().haveSimpleName("LfuPolicy")
                .because("the cache stores values, and the policy decides which key goes")
                .check(cacheClasses());
    }

    @Test
    @DisplayName("Cache knows only the EvictionPolicy interface, never LfuPolicy or LruPolicy")
    void cacheKnowsOnlyTheInterface() {
        noClasses()
                .that().haveSimpleName("Cache")
                .should().dependOnClassesThat().haveSimpleName("LfuPolicy")
                .orShould().dependOnClassesThat().haveSimpleName("LruPolicy")
                .because("a cache that names its policies has to change for every new one")
                .check(cacheClasses());
    }

    @Test
    @DisplayName("LfuCache is a Cache with an LfuPolicy, not a second copy of the cache")
    void lfuCacheBuildsOnCache() {
        classes()
                .that().haveSimpleName("LfuCache")
                .should().dependOnClassesThat().haveSimpleName("Cache")
                .because("storing values and asking the policy is Cache's job, written once")
                .check(cacheClasses());
    }

    private static JavaClasses cacheClasses() {
        return new ClassFileImporter().importPackagesOf(LfuCache.class);
    }
}
