package httprouter.routing;

import static org.junit.jupiter.api.Assertions.assertEquals;

import httprouter.model.Method;
import httprouter.model.Request;
import httprouter.model.Response;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("The Allow header")
class AllowHeaderTest {
    @Test
    @DisplayName("a 405 lists every method the path does take, from every route that matches it")
    void listsMethods() {
        Router router = new Router();
        router.add(Method.POST, "/users/new", request -> Response.ok("create"));
        router.add(Method.GET, "/users/:id", request -> Response.ok("read"));

        Response response = router.handle(Request.of(Method.DELETE, "/users/new"));

        assertEquals(405, response.status());
        assertEquals("GET, POST", response.header("Allow").orElseThrow());
    }
}
