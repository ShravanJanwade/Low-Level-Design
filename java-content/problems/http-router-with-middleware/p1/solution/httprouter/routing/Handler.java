package httprouter.routing;

import httprouter.model.Request;
import httprouter.model.Response;

/** The code behind one route: it turns a request into a response. */
@FunctionalInterface
public interface Handler {
    Response handle(Request request);
}
