import { useQuery } from "@tanstack/react-query";
import { getFixtures, getLeagues, getPlayers, getStandings, getTeam, getTeams, getPlayer } from "../api/footballApi";
export const useTeams = () => useQuery({ queryKey: ["teams"], queryFn: getTeams, staleTime: 1000 * 60 * 60 * 12 });
export const usePlayers = (leagueId?: number) => useQuery({ queryKey: ["players", leagueId ?? "all-top-five"], queryFn: () => getPlayers(leagueId), staleTime: 1000 * 60 * 60 * 6 });
export const useLeagues = () => useQuery({ queryKey: ["leagues"], queryFn: getLeagues, staleTime: 1000 * 60 * 60 * 24 });
export const useStandings = (leagueId: number) => useQuery({ queryKey: ["standings", leagueId], queryFn: () => getStandings(leagueId), staleTime: 1000 * 60 * 60 });
export const useFixtures = (leagueId: number) => useQuery({ queryKey: ["fixtures", leagueId], queryFn: () => getFixtures(leagueId), staleTime: 1000 * 60 * 15 });
export const useTeam = (id: number, enabled = true) => useQuery({ queryKey: ["team", id], queryFn: () => getTeam(id), enabled, staleTime: 1000 * 60 * 60 * 12 });
export const usePlayer = (id: number, enabled = true) => useQuery({ queryKey: ["player", id], queryFn: () => getPlayer(id), enabled, staleTime: 1000 * 60 * 60 * 6 });