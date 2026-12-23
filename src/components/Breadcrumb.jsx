import { Breadcrumbs } from "@mui/material";

import { getChallengeNameShort, getMapName } from "../util/data_util";

import { ObjectName, StyledLink } from "./basic";

export function GoldberriesBreadcrumbs({ campaign, map, challenge, submission, ...props }) {
  return (
    <Breadcrumbs {...props}>
      <StyledLink to={"/campaign/" + campaign.id}>
        <ObjectName>{campaign.name}</ObjectName>
      </StyledLink>
      {map && (
        <StyledLink to={"/map/" + map.id}>
          <ObjectName>{getMapName(map, campaign, false)}</ObjectName>
        </StyledLink>
      )}
      {challenge && (
        <StyledLink to={"/challenge/" + challenge.id}>
          <ObjectName>{getChallengeNameShort(challenge, true)}</ObjectName>
        </StyledLink>
      )}
    </Breadcrumbs>
  );
}
