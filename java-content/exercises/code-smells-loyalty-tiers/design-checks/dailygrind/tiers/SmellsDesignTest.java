package dailygrind.tiers;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import com.tngtech.archunit.core.domain.JavaClass;
import com.tngtech.archunit.core.domain.JavaMethodCall;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.net.URISyntaxException;
import java.nio.file.Path;
import java.util.List;
import java.util.Set;
import java.util.spi.ToolProvider;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class SmellsDesignTest {
    @Test
    @DisplayName("Customer keeps its tier as an enum, not a String")
    void tierIsAnEnum() {
        boolean holdsAnEnum = false;
        for (Field field : Customer.class.getDeclaredFields()) {
            if (Modifier.isStatic(field.getModifiers())) {
                continue;
            }
            if (field.getType() == String.class) {
                assertEquals(
                        "name",
                        field.getName(),
                        "Customer." + field.getName() + " is a String standing in for a tier. Give the tier its own type: an enum named Tier.");
            }
            holdsAnEnum |= field.getType().isEnum();
        }
        assertTrue(holdsAnEnum, "Customer should hold its tier as an enum, such as Tier");
    }

    @Test
    @DisplayName("Each Tier knows its own discount and badge")
    void tierKnowsItsDiscountAndBadge() {
        Class<?> tier = null;
        try {
            tier = Class.forName("dailygrind.tiers.Tier");
        } catch (ClassNotFoundException e) {
            fail("Create an enum named Tier in package dailygrind.tiers, with GOLD, SILVER and NONE");
        }
        assertTrue(tier.isEnum(), "Make Tier an enum: the tiers are a fixed set");
        for (String method : List.of("discountPercent", "badge")) {
            try {
                tier.getMethod(method);
            } catch (NoSuchMethodException e) {
                fail("Give Tier a public method " + method + "(), so each tier carries its own value");
            }
        }
    }

    @Test
    @DisplayName("Neither Till nor Customer contains a switch statement")
    void noSwitchStatements() {
        for (Class<?> type : List.of(Till.class, Customer.class)) {
            String bytecode = javap(type);
            assertFalse(
                    bytecode.contains("tableswitch") || bytecode.contains("lookupswitch"),
                    type.getSimpleName() + " still switches on a tier. Let each Tier carry its own discount and badge instead.");
        }
    }

    @Test
    @DisplayName("Till asks Customer for its discount and badge instead of reading its data")
    void tillAsksInsteadOfReaching() {
        Set<String> allowed = Set.of("discountPercent", "badge");
        JavaClass till = new ClassFileImporter().importClasses(Till.class).get(Till.class);
        for (JavaMethodCall call : till.getMethodCallsFromSelf()) {
            boolean callsCustomer = call.getTargetOwner().isEquivalentTo(Customer.class);
            assertFalse(
                    callsCustomer && !allowed.contains(call.getName()),
                    "Till." + call.getOrigin().getName() + " calls customer." + call.getName()
                            + "(). Move that logic into Customer, and call customer.discountPercent() or customer.badge().");
        }
    }

    /** The class's bytecode as text, from javap, the disassembler that ships with the JDK. */
    private static String javap(Class<?> type) {
        ToolProvider javap = ToolProvider.findFirst("javap")
                .orElseThrow(() -> new AssertionError("This check reads bytecode with javap, which ships with the JDK"));
        Path classFile;
        try {
            classFile = Path.of(type.getResource(type.getSimpleName() + ".class").toURI());
        } catch (URISyntaxException e) {
            throw new AssertionError("Could not find the compiled " + type.getSimpleName(), e);
        }
        StringWriter listing = new StringWriter();
        PrintWriter out = new PrintWriter(listing);
        int status = javap.run(out, new PrintWriter(new StringWriter()), "-c", "-p", classFile.toString());
        out.flush();
        assertEquals(0, status, "javap could not read " + classFile);
        return listing.toString();
    }
}
