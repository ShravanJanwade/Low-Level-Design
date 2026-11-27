package multilevelcache;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.List;
import multilevelcache.cache.CacheLayer;
import multilevelcache.cache.MultiLevelCache;
import multilevelcache.eviction.EvictionPolicy;
import multilevelcache.store.InMemoryStore;
import multilevelcache.write.WritePolicy;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class DesignTest {
    /** Test classes, and the classes nested in them, which these rules leave out. */
    private static final String TESTS = ".*Test(\\$.*)?";

    @Test
    @DisplayName("CacheLayer depends only on the EvictionPolicy interface, never on a concrete policy")
    void layerKnowsOnlyThePolicyInterface() {
        noClasses()
                .that().haveSimpleName("CacheLayer")
                .should().dependOnClassesThat().implement(EvictionPolicy.class)
                .because("the caller chooses each layer's eviction policy, so a new policy never edits CacheLayer")
                .check(cacheClasses());
    }

    @Test
    @DisplayName("MultiLevelCache depends only on the WritePolicy interface, never on WriteThrough or WriteBack")
    void cacheKnowsOnlyTheWritePolicyInterface() {
        noClasses()
                .that().haveSimpleName("MultiLevelCache")
                .should().dependOnClassesThat().implement(WritePolicy.class)
                .because("the caller chooses when writes reach the store, so a new policy never edits the cache")
                .check(cacheClasses());
    }

    @Test
    @DisplayName("No class in multilevelcache.cache names InMemoryStore: the store comes in as a BackingStore")
    void cacheKnowsOnlyTheStoreInterface() {
        noClasses()
                .that().resideInAPackage("multilevelcache.cache..")
                .and().haveNameNotMatching(TESTS)
                .should().dependOnClassesThat().belongToAnyOf(InMemoryStore.class)
                .because("a real database plugs in through BackingStore alone")
                .check(cacheClasses());
    }

    @Test
    @DisplayName("CacheLayer and MultiLevelCache keep every field private")
    void fieldsArePrivate() {
        for (Class<?> type : List.of(CacheLayer.class, MultiLevelCache.class)) {
            for (Field field : type.getDeclaredFields()) {
                assertTrue(Modifier.isPrivate(field.getModifiers()),
                        type.getSimpleName() + "." + field.getName() + " should be private");
            }
        }
    }

    private static JavaClasses cacheClasses() {
        return new ClassFileImporter().importPackages("multilevelcache");
    }
}
