# Build stage
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY ["project-a.sln", "nuget.config", "./"]
COPY ["src/ProjectA.Domain/ProjectA.Domain.csproj", "src/ProjectA.Domain/"]
COPY ["src/ProjectA.Data/ProjectA.Data.csproj", "src/ProjectA.Data/"]
COPY ["src/ProjectA.Services/ProjectA.Services.csproj", "src/ProjectA.Services/"]
COPY ["src/ProjectA.Web/ProjectA.Web.csproj", "src/ProjectA.Web/"]
RUN dotnet restore "project-a.sln"
COPY . .
RUN dotnet publish "src/ProjectA.Web/ProjectA.Web.csproj" -c Release --no-restore -o /app/publish /p:UseAppHost=false

# Runtime stage (minimal, non-root)
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
EXPOSE 8080
ENV PORT=8080 \
    ASPNETCORE_ENVIRONMENT=Production \
    PUSKUL_DB_PATH=/app/App_Data/puskul.db \
    PUSKUL_KEYS_PATH=/app/App_Data/keys
COPY --from=build /app/publish .
RUN mkdir -p /app/App_Data/keys && chown -R $APP_UID:$APP_UID /app/App_Data
USER $APP_UID
ENTRYPOINT ["dotnet", "ProjectA.Web.dll"]
