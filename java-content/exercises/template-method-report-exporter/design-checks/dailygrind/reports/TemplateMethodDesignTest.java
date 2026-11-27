package dailygrind.reports;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class TemplateMethodDesignTest {
    private static final List<Class<?>> FORMATS = List.of(CsvExporter.class, TextExporter.class);

    @Test
    @DisplayName("ReportExporter is an abstract class")
    void baseIsAbstract() {
        assertTrue(Modifier.isAbstract(reportExporter().getModifiers()), "Mark ReportExporter abstract: nobody exports in no format at all");
    }

    @Test
    @DisplayName("CsvExporter and TextExporter extend ReportExporter")
    void formatsExtendTheBase() {
        for (Class<?> format : FORMATS) {
            assertEquals(reportExporter(), format.getSuperclass(), format.getSimpleName() + " must extend ReportExporter");
        }
    }

    @Test
    @DisplayName("ReportExporter.export is final, so no format can reorder the steps")
    void templateMethodIsFinal() {
        try {
            Method export = reportExporter().getDeclaredMethod("export", List.class);
            assertTrue(Modifier.isFinal(export.getModifiers()), "Make ReportExporter.export final");
        } catch (NoSuchMethodException e) {
            fail("Give ReportExporter a method export(List<SalesLine> lines) that runs the shared steps");
        }
    }

    @Test
    @DisplayName("CsvExporter and TextExporter leave export to ReportExporter")
    void formatsKeepOnlyTheirOwnSteps() {
        for (Class<?> format : FORMATS) {
            boolean ownExport = Arrays.stream(format.getDeclaredMethods()).anyMatch(m -> m.getName().equals("export"));
            assertTrue(!ownExport, "Delete " + format.getSimpleName() + ".export: the shared steps now live in ReportExporter");
        }
    }

    private static Class<?> reportExporter() {
        try {
            return Class.forName("dailygrind.reports.ReportExporter");
        } catch (ClassNotFoundException e) {
            return fail("Create a class named ReportExporter in the dailygrind.reports package");
        }
    }
}
