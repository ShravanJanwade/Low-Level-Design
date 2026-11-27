package dailygrind.rewards;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.Constructor;
import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.lang.reflect.TypeVariable;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class RewardsDesignTest {
    @Test
    @DisplayName("Reward is an interface («interface»)")
    void rewardIsAnInterface() {
        assertTrue(Reward.class.isInterface(), "The diagram marks Reward «interface», so declare it as an interface");
    }

    @Test
    @DisplayName("DrinkReward is an abstract class that implements Reward (italic name)")
    void drinkRewardIsAbstract() {
        assertFalse(DrinkReward.class.isInterface(), "DrinkReward is a class, not an interface");
        assertTrue(Modifier.isAbstract(DrinkReward.class.getModifiers()), "DrinkReward's name is in italics, so make the class abstract");
        assertTrue(Reward.class.isAssignableFrom(DrinkReward.class), "DrinkReward implements Reward: the dashed line with a hollow triangle");
    }

    @Test
    @DisplayName("DrinkReward.kind() is protected and abstract (# and italics)")
    void kindIsProtectedAndAbstract() {
        int modifiers = declaredMethod(DrinkReward.class, "kind").getModifiers();
        assertTrue(Modifier.isProtected(modifiers), "kind() is marked #, so make it protected");
        assertTrue(Modifier.isAbstract(modifiers), "kind() is in italics, so make it abstract");
    }

    @Test
    @DisplayName("DrinkReward.drinkName is protected and final (#)")
    void drinkNameIsProtected() throws NoSuchFieldException {
        int modifiers = DrinkReward.class.getDeclaredField("drinkName").getModifiers();
        assertTrue(Modifier.isProtected(modifiers), "drinkName is marked #, so make it protected");
        assertTrue(Modifier.isFinal(modifiers), "drinkName never changes after construction, so make it final");
    }

    @Test
    @DisplayName("DrinkReward's constructor is protected (#)")
    void constructorIsProtected() {
        for (Constructor<?> constructor : DrinkReward.class.getDeclaredConstructors()) {
            assertTrue(Modifier.isProtected(constructor.getModifiers()), "The constructor is marked #, so make it protected");
        }
    }

    @Test
    @DisplayName("RewardCatalog.MAX_REWARDS is a public static final int (+ and underlined)")
    void maxRewardsIsAStaticConstant() {
        try {
            Field field = RewardCatalog.class.getField("MAX_REWARDS");
            int modifiers = field.getModifiers();
            assertTrue(Modifier.isStatic(modifiers), "MAX_REWARDS is underlined, so make it static");
            assertTrue(Modifier.isFinal(modifiers), "MAX_REWARDS is a constant, so make it final");
            assertEquals(int.class, field.getType(), "MAX_REWARDS is an int");
        } catch (NoSuchFieldException e) {
            fail("Declare public static final int MAX_REWARDS = 20 in RewardCatalog");
        }
    }

    @Test
    @DisplayName("RewardCatalog.rewards is private (-)")
    void rewardsFieldIsPrivate() throws NoSuchFieldException {
        int modifiers = RewardCatalog.class.getDeclaredField("rewards").getModifiers();
        assertTrue(Modifier.isPrivate(modifiers), "rewards is marked -, so make it private");
    }

    @Test
    @DisplayName("RewardCatalog.size() is package-private (~)")
    void sizeIsPackagePrivate() {
        int modifiers = declaredMethod(RewardCatalog.class, "size").getModifiers();
        boolean packagePrivate = !Modifier.isPublic(modifiers) && !Modifier.isProtected(modifiers) && !Modifier.isPrivate(modifiers);
        assertTrue(packagePrivate, "size() is marked ~, so write it with no access modifier at all");
    }

    @Test
    @DisplayName("RewardCatalog.withHouseRewards() is static (underlined)")
    void factoryIsStatic() {
        int modifiers = declaredMethod(RewardCatalog.class, "withHouseRewards").getModifiers();
        assertTrue(Modifier.isStatic(modifiers), "withHouseRewards() is underlined, so make it static");
    }

    @Test
    @DisplayName("RewardCatalog declares a type parameter T bounded by Reward")
    void catalogIsGeneric() {
        TypeVariable<?>[] parameters = RewardCatalog.class.getTypeParameters();
        assertEquals(1, parameters.length, "The diagram names RewardCatalog<T extends Reward>: declare one type parameter");
        assertEquals(Reward.class, parameters[0].getBounds()[0], "Bound the type parameter: <T extends Reward>");
    }

    private static Method declaredMethod(Class<?> owner, String name) {
        try {
            return owner.getDeclaredMethod(name);
        } catch (NoSuchMethodException e) {
            return fail(owner.getSimpleName() + " needs the method " + name + "() from the diagram");
        }
    }
}
