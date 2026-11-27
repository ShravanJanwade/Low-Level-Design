package snakegame.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import snakegame.model.Direction;
import snakegame.model.Food;
import snakegame.model.GameStatus;
import snakegame.model.Grid;
import snakegame.model.Meal;
import snakegame.model.Position;
import snakegame.model.Snake;
import snakegame.strategy.EdgeRule;
import snakegame.strategy.FoodSource;
import snakegame.strategy.ScoringRule;

/** One game of snake: the snake moves, eats, grows and scores until it crashes or covers the whole grid. */
public final class SnakeGame {
    private final Grid grid;
    private final EdgeRule edges;
    private final FoodSource foodSource;
    private final ScoringRule scoring;
    private final Snake snake;
    private final List<GameListener> listeners = new ArrayList<>();
    private Direction heading = Direction.RIGHT;
    private Direction lastMoved = Direction.RIGHT;
    private Food food; // null once no free cell is left
    private int pendingGrowth;
    private int stepsSinceMeal;
    private int score;
    private GameStatus status = GameStatus.RUNNING;

    public SnakeGame(Grid grid, Position start, EdgeRule edges, FoodSource foodSource, ScoringRule scoring) {
        this.grid = Objects.requireNonNull(grid, "grid");
        Objects.requireNonNull(start, "start");
        if (!grid.contains(start)) {
            throw new IllegalArgumentException("The start " + start + " is not on the grid");
        }
        this.edges = Objects.requireNonNull(edges, "edges");
        this.foodSource = Objects.requireNonNull(foodSource, "foodSource");
        this.scoring = Objects.requireNonNull(scoring, "scoring");
        this.snake = new Snake(start);
        placeFood();
    }

    /** Heads the snake in a new direction from the next step on; turning straight back is ignored. */
    public void turn(Direction direction) {
        Objects.requireNonNull(direction, "direction");
        requireRunning();
        if (direction != lastMoved.opposite()) {
            heading = direction;
        }
    }

    /** Moves the snake one cell. Hitting a wall or the body ends the game and leaves the snake where it was. */
    public void step() {
        requireRunning();
        Optional<Position> target = edges.next(snake.head(), heading, grid);
        if (target.isEmpty()) {
            finish(GameStatus.CRASHED);
            return;
        }
        Position next = target.get();
        Food eaten = food != null && food.position().equals(next) ? food : null;
        int growth = pendingGrowth + (eaten == null ? 0 : eaten.type().growth());
        boolean growing = growth > 0;
        if (hitsBody(next, growing)) {
            finish(GameStatus.CRASHED);
            return;
        }
        pendingGrowth = growing ? growth - 1 : 0;
        snake.advance(next, growing);
        lastMoved = heading;
        stepsSinceMeal++;
        if (eaten != null) {
            eat(eaten);
        }
    }

    public GameStatus status() {
        return status;
    }

    public int score() {
        return score;
    }

    public Position head() {
        return snake.head();
    }

    /** The snake's cells from head to tail. */
    public List<Position> body() {
        return snake.cells();
    }

    public int length() {
        return snake.length();
    }

    public Direction heading() {
        return heading;
    }

    /** The food on the grid, or empty once the snake covers every cell. */
    public Optional<Food> food() {
        return Optional.ofNullable(food);
    }

    /** Lets a listener hear about every meal and the end of the game. */
    public void addListener(GameListener listener) {
        listeners.add(Objects.requireNonNull(listener, "listener"));
    }

    /** Scores the meal with the scoring rule, tells the listeners, then puts down the next food. */
    private void eat(Food eaten) {
        score += scoring.points(new Meal(eaten.type(), stepsSinceMeal));
        stepsSinceMeal = 0;
        for (GameListener listener : listeners) {
            listener.onMeal(eaten, score);
        }
        placeFood();
    }

    /** Ends the game once, and tells the listeners how it ended. */
    private void finish(GameStatus result) {
        status = result;
        for (GameListener listener : listeners) {
            listener.onGameOver(result, score);
        }
    }

    /** The tail's cell is free in a step where the tail moves away, and taken in a step where the snake grows. */
    private boolean hitsBody(Position next, boolean growing) {
        return snake.occupies(next) && (growing || !next.equals(snake.tail()));
    }

    /** Asks the food source for food on a free cell; with no free cell left, the game is won. */
    private void placeFood() {
        List<Position> free = grid.cells().stream().filter(cell -> !snake.occupies(cell)).toList();
        if (free.isEmpty()) {
            food = null;
            finish(GameStatus.WON);
            return;
        }
        Food placed = Objects.requireNonNull(foodSource.place(free), "the food source returned no food");
        if (!free.contains(placed.position())) {
            throw new IllegalStateException("The food source chose " + placed.position() + ", which is not free");
        }
        food = placed;
    }

    private void requireRunning() {
        if (status.isOver()) {
            throw new IllegalStateException("The game is over: " + status);
        }
    }
}
