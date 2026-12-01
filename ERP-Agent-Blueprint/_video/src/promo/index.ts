import React from 'react';
import {registerRoot, Still} from 'remotion';
import {Post, POST_W, POST_H} from './Post';
import {Post2, POST2_W, POST2_H} from './Post2';
import {Post3, POST3_W, POST3_H} from './Post3';
import {Post4, POST4_W, POST4_H} from './Post4';

const PromoRoot: React.FC = () =>
  React.createElement(React.Fragment, null,
    React.createElement(Still, {id: 'LinkedInPost', component: Post, width: POST_W, height: POST_H}),
    React.createElement(Still, {id: 'LinkedInPost2', component: Post2, width: POST2_W, height: POST2_H}),
    React.createElement(Still, {id: 'LinkedInPost3', component: Post3, width: POST3_W, height: POST3_H}),
    React.createElement(Still, {id: 'LinkedInPost4', component: Post4, width: POST4_W, height: POST4_H}),
  );

registerRoot(PromoRoot);
