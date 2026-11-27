package httprouter.routing;

import static org.junit.jupiter.api.Assertions.assertEquals;

import httprouter.model.Method;
import httprouter.model.Request;
import httprouter.model.Response;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Router, part 2: parameters and wildcards")
class ParamsAndWildcardsTest {
    private final Router router = new Router();

    @Test
    @DisplayName("a parameter segment matches any one segment and passes its value to the handler")
    void parameter() {
        router.add(Method.GET, "/users/:id", request -> Response.ok("user " + request.param("id").orElseThrow()));

        assertEquals("user 42", body(Method.GET, "/users/42"));
    }

    @Test
    @DisplayName("an exact route wins over a parameter route")
    void exactBeatsParameter() {
        router.add(Method.GET, "/users/:id", request -> Response.ok("a user"));
        router.add(Method.GET, "/users/new", request -> Response.ok("the form"));

        assertEquals("the form", body(Method.GET, "/users/new"));
        assertEquals("a user", body(Method.GET, "/users/7"));
    }

    @Test
    @DisplayName("a parameter route wins over a wildcard route")
    void parameterBeatsWildcard() {
        router.add(Method.GET, "/files/*", request -> Response.ok("wildcard"));
        router.add(Method.GET, "/files/:name", request -> Response.ok("parameter"));

        assertEquals("parameter", body(Method.GET, "/files/a.txt"));
        assertEquals("wildcard", body(Method.GET, "/files/docs/a.txt"));
    }

    @Test
    @DisplayName("a wildcard matches the rest of the path, and passes it as the * parameter")
    void wildcard() {
        router.add(Method.GET, "/files/*", request -> Response.ok(request.param("*").orElseThrow()));

        assertEquals("reports/2026/q3.pdf", body(Method.GET, "/files/reports/2026/q3.pdf"));
    }

    @Test
    @DisplayName("routing backs off an exact segment when the rest of the path does not match below it")
    void backtracking() {
        router.add(Method.GET, "/users/new/edit", request -> Response.ok("edit the form"));
        router.add(Method.GET, "/users/:id/posts", request -> Response.ok("posts of " + request.param("id").orElseThrow()));

        assertEquals("posts of new", body(Method.GET, "/users/new/posts"));
    }

    @Test
    @DisplayName("a parameter can be followed by more segments")
    void parameterInTheMiddle() {
        router.add(Method.GET, "/users/:id/posts", request -> Response.ok("posts of " + request.param("id").orElseThrow()));

        assertEquals("posts of 42", body(Method.GET, "/users/42/posts"));
        assertEquals(404, router.handle(Request.of(Method.GET, "/users/42")).status());
    }

    @Test
    @DisplayName("a wildcard needs at least one segment to match")
    void wildcardNeedsASegment() {
        router.add(Method.GET, "/files/*", request -> Response.ok("a file"));

        assertEquals(404, router.handle(Request.of(Method.GET, "/files")).status());
    }

    private String body(Method method, String path) {
        return router.handle(Request.of(method, path)).body();
    }
}
