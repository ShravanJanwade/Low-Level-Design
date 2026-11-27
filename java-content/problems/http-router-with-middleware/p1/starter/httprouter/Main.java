package httprouter;

import httprouter.model.Method;
import httprouter.model.Request;
import httprouter.model.Response;
import httprouter.routing.Router;

/** Runs part 1: exact routes, with 404 for an unknown path and 405 for a method a path does not take. */
public final class Main {
    public static void main(String[] args) {
        Router router = new Router();
        router.add(Method.GET, "/", request -> Response.ok("home"));
        router.add(Method.GET, "/users", request -> Response.ok("all users"));
        router.add(Method.POST, "/users", request -> Response.of(201, "user created"));
        router.add(Method.GET, "/users/admins", request -> Response.ok("the admins"));

        send(router, Method.GET, "/");
        send(router, Method.GET, "/users");
        send(router, Method.POST, "/users/");
        send(router, Method.GET, "/users/admins");
        send(router, Method.DELETE, "/users");
        send(router, Method.GET, "/users/42");
    }

    private static void send(Router router, Method method, String path) {
        Response response = router.handle(Request.of(method, path));
        System.out.println(method + " " + path + " -> " + response.status() + " " + response.body());
    }
}
