package httprouter.routing;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import httprouter.model.Method;
import httprouter.model.Request;
import httprouter.model.Response;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Router, part 2: parameters and wildcards, hidden cases")
class ParamsAndWildcardsHiddenTest {
    private final Router router = new Router();

    @Test
    @DisplayName("a route can have two parameters")
    void twoParameters() {
        router.add(Method.GET, "/users/:userId/posts/:postId",
                request -> Response.ok(request.param("userId").orElseThrow() + "/" + request.param("postId").orElseThrow()));

        assertEquals("7/99", body(Method.GET, "/users/7/posts/99"));
    }

    @Test
    @DisplayName("a wildcard must be the last segment")
    void wildcardLast() {
        assertThrows(IllegalArgumentException.class, () -> router.add(Method.GET, "/files/*/raw", request -> Response.ok("x")));
    }

    @Test
    @DisplayName("two names for the parameter in one place are refused")
    void clashingNames() {
        router.add(Method.GET, "/users/:id", request -> Response.ok("x"));

        assertThrows(IllegalArgumentException.class,
                () -> router.add(Method.GET, "/users/:userId/posts", request -> Response.ok("y")));
    }

    @Test
    @DisplayName("a parameter needs a name")
    void unnamedParameter() {
        assertThrows(IllegalArgumentException.class, () -> router.add(Method.GET, "/users/:", request -> Response.ok("x")));
    }

    @Test
    @DisplayName("an exact route for another method does not block a parameter route for this one")
    void methodBacktracking() {
        router.add(Method.POST, "/users/new", request -> Response.ok("create"));
        router.add(Method.GET, "/users/:id", request -> Response.ok("user " + request.param("id").orElseThrow()));

        assertEquals("user new", body(Method.GET, "/users/new"));
        assertEquals(405, router.handle(Request.of(Method.DELETE, "/users/new")).status());
    }

    @Test
    @DisplayName("parameters from a branch that did not match are not passed on")
    void noStaleParameters() {
        router.add(Method.GET, "/a/:x/c", request -> Response.ok("x"));
        router.add(Method.GET, "/a/*", request -> Response.ok(String.valueOf(request.params())));

        assertEquals(String.valueOf(Map.of("*", "b/d")), body(Method.GET, "/a/b/d"));
    }

    @Test
    @DisplayName("a root wildcard catches every path no other route matches")
    void rootWildcard() {
        router.add(Method.GET, "/health", request -> Response.ok("fine"));
        router.add(Method.GET, "/*", request -> Response.ok("page " + request.param("*").orElseThrow()));

        assertEquals("fine", body(Method.GET, "/health"));
        assertEquals("page docs/intro", body(Method.GET, "/docs/intro"));
    }

    @Test
    @DisplayName("the same parameter route can be added for several methods")
    void methodsOnAParameterRoute() {
        router.add(Method.GET, "/users/:id", request -> Response.ok("read"));
        router.add(Method.DELETE, "/users/:id", request -> Response.ok("deleted"));

        assertEquals("deleted", body(Method.DELETE, "/users/5"));
        assertThrows(IllegalArgumentException.class, () -> router.add(Method.GET, "/users/:id", request -> Response.ok("again")));
    }

    private String body(Method method, String path) {
        return router.handle(Request.of(method, path)).body();
    }
}
