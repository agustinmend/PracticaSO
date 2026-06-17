using Dapper;
using MySqlConnector;
using Serilog;
using StackExchange.Redis;
using System.Text.Json;
using System.Text.Encodings.Web;
using System.Text.Unicode;

Log.Logger = new LoggerConfiguration()
    .MinimumLevel.Information()
    .WriteTo.Console()
    .WriteTo.File(
        path: "/app/logs/app-.log",
        rollingInterval: RollingInterval.Day,
        retainedFileCountLimit: 7,
        outputTemplate: "{Timestamp:yyyy-MM-dd HH:mm:ss} [{Level:u3}] {Message:lj}{NewLine}{Exception}"
    )
    .CreateLogger();

try
{
    Log.Information("Iniciando backend-csharp...");

    var builder = WebApplication.CreateBuilder(args);
    builder.Host.UseSerilog();

    var jsonOptions = new JsonSerializerOptions
    {
        Encoder = JavaScriptEncoder.Create(UnicodeRanges.All)
    };

    var connectionString = Environment.GetEnvironmentVariable("DB_CONNECTION")
        ?? throw new InvalidOperationException("DB_CONNECTION no esta definida.");

    builder.Services.AddScoped<MySqlConnection>(_ =>
    {
        var conn = new MySqlConnection(connectionString);
        conn.Open();
        new MySqlCommand("SET NAMES utf8mb4", conn).ExecuteNonQuery();
        conn.Close();
        return conn;
    });

    var redisHost = Environment.GetEnvironmentVariable("REDIS_HOST") ?? "redis";
    var redisPort = Environment.GetEnvironmentVariable("REDIS_PORT") ?? "6379";
    var redis = await ConnectionMultiplexer.ConnectAsync($"{redisHost}:{redisPort}");
    builder.Services.AddSingleton<IConnectionMultiplexer>(redis);

    var app = builder.Build();

    app.MapGet("/health", async (MySqlConnection db, IConnectionMultiplexer redis) =>
    {
        try
        {
            await db.OpenAsync();
            var count = await db.QuerySingleAsync<int>("SELECT COUNT(*) FROM clientes");
            var cache = redis.GetDatabase();
            await cache.PingAsync();
            Log.Information("Health check OK - clientes: {Count}", count);
            return Results.Ok(new { status = "healthy", db = "connected", redis = "connected", clientes = count });
        }
        catch (Exception ex)
        {
            Log.Error(ex, "Health check fallido");
            return Results.Problem($"Error: {ex.Message}");
        }
    });

    app.MapGet("/clientes", async (MySqlConnection db, IConnectionMultiplexer redis) =>
    {
        const string cacheKey = "clientes:all";
        var cache = redis.GetDatabase();

        var cached = await cache.StringGetAsync(cacheKey);
        if (cached.HasValue)
        {
            Log.Information("GET /clientes - cache HIT");
            return Results.Ok(new { cache = "HIT", data = JsonSerializer.Deserialize<object>(cached!, jsonOptions) });
        }

        Log.Information("GET /clientes - cache MISS");
        await db.OpenAsync();
        var clientes = (await db.QueryAsync("SELECT * FROM clientes")).ToList();
        await cache.StringSetAsync(cacheKey, JsonSerializer.Serialize(clientes, jsonOptions), TimeSpan.FromMinutes(5));
        Log.Information("GET /clientes - guardado en cache (TTL 5min)");
        return Results.Ok(new { cache = "MISS", data = clientes });
    });

    app.MapGet("/clientes/{id:int}", async (int id, MySqlConnection db, IConnectionMultiplexer redis) =>
    {
        var cacheKey = $"clientes:{id}";
        var cache = redis.GetDatabase();

        var cached = await cache.StringGetAsync(cacheKey);
        if (cached.HasValue)
        {
            Log.Information("GET /clientes/{Id} - cache HIT", id);
            return Results.Ok(new { cache = "HIT", data = JsonSerializer.Deserialize<object>(cached!, jsonOptions) });
        }

        Log.Information("GET /clientes/{Id} - cache MISS", id);
        await db.OpenAsync();
        var cliente = await db.QuerySingleOrDefaultAsync("SELECT * FROM clientes WHERE id = @id", new { id });

        if (cliente is null)
        {
            Log.Warning("Cliente {Id} no encontrado", id);
            return Results.NotFound(new { message = $"Cliente {id} no encontrado." });
        }

        await cache.StringSetAsync(cacheKey, JsonSerializer.Serialize(cliente, jsonOptions), TimeSpan.FromMinutes(5));
        Log.Information("GET /clientes/{Id} - guardado en cache (TTL 5min)", id);
        return Results.Ok(new { cache = "MISS", data = cliente });
    });

    app.Run();
}
catch (Exception ex)
{
    Log.Fatal(ex, "La aplicacion fallo al iniciar");
}
finally
{
    Log.CloseAndFlush();
}