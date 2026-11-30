# Build stage
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY ["project-a.csproj", "nuget.config", "./"]
RUN dotnet restore "project-a.csproj"
COPY . .
RUN dotnet publish "project-a.csproj" -c Release --no-restore -o /app/publish /p:UseAppHost=false

# Runtime stage (minimal, non-root)
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080 \
    ASPNETCORE_ENVIRONMENT=Production
COPY --from=build /app/publish .
USER $APP_UID
ENTRYPOINT ["dotnet", "project-a.dll"]
