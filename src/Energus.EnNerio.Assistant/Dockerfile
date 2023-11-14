#See https://aka.ms/customizecontainer to learn how to customize your debug container and how Visual Studio uses this Dockerfile to build your images for faster debugging.

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS base
USER app
WORKDIR /app
EXPOSE 8080
EXPOSE 8081

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
ARG BUILD_CONFIGURATION=Release
WORKDIR /src

COPY "nuget.config" "/"

COPY Energus.EnNerio.Assistant.slnx .

COPY src/Energus.EnNerio.Assistant/Energus.EnNerio.Assistant.csproj \
    src/Energus.EnNerio.Assistant/

RUN dotnet restore Energus.EnNerio.Assistant.slnx

COPY src/   src/

FROM build AS publish
ARG BUILD_CONFIGURATION=Release
RUN dotnet publish "src/Energus.EnNerio.Assistant/Energus.EnNerio.Assistant.csproj" -c $BUILD_CONFIGURATION -o /app/publish /p:UseAppHost=false

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "Energus.EnNerio.Assistant.dll"]
