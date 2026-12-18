FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY ["nuget.config", "global.json", "./"]
COPY ["src/ProjectA.Domain/ProjectA.Domain.csproj", "src/ProjectA.Domain/"]
COPY ["src/ProjectA.Data/ProjectA.Data.csproj", "src/ProjectA.Data/"]
COPY ["src/ProjectA.Services/ProjectA.Services.csproj", "src/ProjectA.Services/"]
COPY ["src/ProjectA.Web/ProjectA.Web.csproj", "src/ProjectA.Web/"]
RUN dotnet restore "src/ProjectA.Web/ProjectA.Web.csproj"
COPY . .
RUN dotnet publish "src/ProjectA.Web/ProjectA.Web.csproj" -c Release --no-restore -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
EXPOSE 8080
ENV PORT=8080 \
    ASPNETCORE_ENVIRONMENT=Production \
    PUSKUL_DB_PATH=/app/App_Data/puskul.db \
    PUSKUL_KEYS_PATH=/app/App_Data/keys
COPY --from=build /app/publish .
RUN apt-get update && apt-get upgrade -y --no-install-recommends && rm -rf /var/lib/apt/lists/* \
    && mkdir -p /app/App_Data/keys && chown -R $APP_UID:$APP_UID /app/App_Data
USER $APP_UID
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
    CMD ["dotnet", "ProjectA.Web.dll", "--healthcheck"]
ENTRYPOINT ["dotnet", "ProjectA.Web.dll"]
