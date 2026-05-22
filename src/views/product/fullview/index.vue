<template>
  <!-- 全景 -->
  <div class="fullview-container">
    <!-- 头部 -->
    <div class="header">
      <div class="logo" :style="'background-image:url(' + headerLogo + ');'" />
      <div class="right-block">
        <div class="header-right">
          <div class="info">
            <div class="info-left">
              <div>
                <el-tooltip
                  :disabled="!tooltipDisabled"
                  effect="light"
                  content="工单号"
                  placement="top-start"
                >
                  <div class="our-code">{{ mainInfo.code }}</div>
                </el-tooltip>
                <div class="customer-code">
                  <div v-show="!mainInfo.orderCode">-</div>
                  <el-tooltip
                    v-show="mainInfo.orderCode"
                    :disabled="!tooltipDisabled"
                    effect="light"
                    content="订单号"
                    placement="top-start"
                  >
                    <div>
                      {{ mainInfo.orderCode }}
                    </div>
                  </el-tooltip>
                </div>
              </div>
              <div>
                <div>{{ mainInfo.customerName }}</div>
                <!-- :disabled="!tooltipDisabled" -->
                <el-tooltip
                  v-show="mainInfo.prodName"
                  effect="light"
                  :content="mainInfo.prodName"
                  placement="top"
                >
                  <div class="customer customer-tooltip">
                    {{ mainInfo.prodName }}
                  </div>
                </el-tooltip>
              </div>
            </div>
            <div class="info-center">
              <div class="time">
                <div class="receive-time">
                  <div>接单日期</div>
                  <div>{{ mainInfo.writeTime }}</div>
                </div>
                <div class="delivery-time">
                  <div>交货日期</div>
                  <div>{{ mainInfo.deliveryTime }}</div>
                </div>
              </div>
              <div class="number">
                <el-tooltip
                  :disabled="!tooltipDisabled"
                  effect="light"
                  content="任务数量"
                  placement="top-start"
                >
                  <div>{{ mainInfo.prodNumber }}</div>
                </el-tooltip>
                <el-tooltip
                  :disabled="!tooltipDisabled"
                  effect="light"
                  content="尺寸"
                  placement="top-start"
                >
                  <div>{{ mainInfo.prodSize }}</div>
                </el-tooltip>
              </div>
            </div>
            <div class="info-right">
              <div class="part-salesman">
                <div class="part">
                  <div>部件数</div>
                  <div>{{ mainInfo.parts ? mainInfo.parts.length : "" }}</div>
                </div>
                <div class="salesman">
                  <div>业务员</div>
                  <div>
                    {{ mainInfo.businessMan ? mainInfo.businessMan : "----" }}
                  </div>
                </div>
              </div>
              <div class="progress">
                <el-tooltip
                  :disabled="!tooltipDisabled"
                  effect="light"
                  content="订单进度"
                  placement="top-start"
                >
                  <el-progress
                    type="dashboard"
                    :stroke-width="12"
                    :width="68"
                    :percentage="percentage"
                    stroke-linecap="square"
                    color="#878787"
                  />
                </el-tooltip>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- 标签栏 -->
    <div class="tab">
      <div class="tab-left">
        <div class="item">
          <div>部件</div>
        </div>
      </div>
      <div class="tab-right">
        <div class="item">
          <div>用料</div>
        </div>
        <div class="item">
          <div>进度</div>
        </div>
        <div class="item">
          <div>检验</div>
        </div>
        <div class="item">
          <div>设备/人员</div>
        </div>
        <div class="item">
          <div>档案/模具</div>
        </div>
      </div>
    </div>
    <div class="parts" :class="{ isunion: mainInfo.isUnion }">
      <div v-for="(item, index) in parts" :key="index" class="main-block">
        <!-- 封面 -->
        <div v-if="index == 0" class="cover">
          <div class="cover-left">
            <div class="part-name">
              <!-- 标题 -->
              <div class="title">
                <div class="name">部件名称</div>
                <div class="task">任务数</div>
                <div class="block" />
              </div>
              <!-- 副标题 -->
              <div class="subtit">
                <div class="name">
                  <div>{{ Number(index) + 1 }}</div>
                  <el-tooltip
                    class="item"
                    effect="dark"
                    :content="item.name"
                    placement="top-start"
                  >
                    <div class="item-name">{{ item.name }}</div>
                  </el-tooltip>
                </div>
                <div class="task">{{ item.productNumber }}</div>
                <div class="block">
                  <div class="strategy">
                    <div class="label">拼版策略：</div>
                    <div>{{ item.pasteupTypeDesc }}</div>
                  </div>
                  <div class="process-num">
                    <div class="label">
                      <span>工艺：</span>
                      <span>{{
                        item.processes ? item.processes.length : ""
                      }}</span>
                    </div>
                    <div class="btns">
                      <!--下面三个 :disabled="!tooltipDisabled" -->
                      <el-tooltip
                        effect="light"
                        content="未开始工艺"
                        placement="top-start"
                      >
                        <div class="GRAY">{{ item | filterProsee(0) }}</div>
                      </el-tooltip>
                      <el-tooltip
                        effect="light"
                        content="生产中工艺"
                        placement="top-start"
                      >
                        <div class="ORANGE">{{ item | filterProsee(1) }}</div>
                      </el-tooltip>
                      <el-tooltip
                        effect="light"
                        content="已完成工艺"
                        placement="top-start"
                      >
                        <div class="GREEN">{{ item | filterProsee(2) }}</div>
                      </el-tooltip>
                    </div>
                  </div>
                </div>
              </div>
              <div class="process-block">
                <!-- 工艺流程 -->
                <div class="process">
                  <div
                    v-for="(it, idx) in item.processes"
                    :key="idx"
                    class="item"
                  >
                    <el-tooltip
                      :disabled="it.nameTooltip"
                      effect="dark"
                      :content="it.name"
                      placement="top-start"
                    >
                      <div
                        class="label"
                        :class="setClass(it)"
                        @mouseenter="showTooltip($event, it)"
                      >
                        {{ it.name }}
                      </div>
                    </el-tooltip>
                    <div class="block">
                      <el-tooltip
                        effect="dark"
                        :disabled="it.msgTooltip"
                        :content="it.message"
                        placement="top-start"
                      >
                        <div class="txt" @mouseenter="showTooltip($event, it)">
                          {{ it.message }}
                        </div>
                      </el-tooltip>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="cover-right">
            <div class="item material">
              <div class="block">
                <div class="table-header">
                  <div>物料名称</div>
                  <div>规格</div>
                  <div>领料总数</div>
                  <div>状态</div>
                </div>
                <div class="table-body">
                  <el-table
                    :data="item.materials"
                    size="small"
                    height="100%"
                    :show-header="false"
                  >
                    <el-table-column
                      label="物料名称"
                      prop="materialName"
                      align="center"
                      :show-overflow-tooltip="true"
                      min-width="60"
                    />
                    <el-table-column
                      label="规格"
                      prop="materialSize"
                      align="center"
                      :show-overflow-tooltip="true"
                      min-width="60"
                    />
                    <el-table-column
                      align="center"
                      prop="planNumber"
                      label="领料总数"
                      :show-overflow-tooltip="true"
                      min-width="60"
                    />
                    <el-table-column
                      align="center"
                      :show-overflow-tooltip="true"
                      min-width="60"
                      prop="state"
                      label="状态"
                    />
                  </el-table>
                </div>
              </div>
            </div>
            <div class="item progress">
              <div class="block">
                <div class="table-header progress-header">
                  <div>工序</div>
                  <div>数量</div>
                  <div class="plan-time">计划时间</div>
                  <div>实际时间</div>
                </div>
                <div class="table-body">
                  <el-table
                    class="progress-table"
                    size="small"
                    :data="item.processesArr"
                    height="100%"
                    :show-header="false"
                    :span-method="arraySpanMethod"
                    :row-class-name="tableRowClassName"
                  >
                    <el-table-column
                      ref="pro-box"
                      class="pro-box"
                      align="center"
                      label="工序"
                      :show-overflow-tooltip="true"
                      min-width="38"
                    >
                      <template slot-scope="scope">
                        <div v-if="scope.$index % 2 !== 0" class="progress">
                          <el-progress
                            :percentage="scope.row.percentage"
                            color="#2cdc1e"
                            :stroke-width="4"
                            :show-text="false"
                          />
                        </div>
                        <div v-else class="customer-tooltip">
                          {{ scope.row.name }}
                          <p v-show="scope.row.isOut" style="font-size: 12px">
                            (外协)
                          </p>
                        </div>
                      </template>
                    </el-table-column>
                    <el-table-column align="center" label="数量" min-width="48">
                      <template slot-scope="scope">
                        <el-tooltip
                          effect="dark"
                          :content="`任务数${scope.row.number}`"
                          placement="top-start"
                        >
                          <div class="progress-number customer-tooltip">
                            {{ scope.row.number }}
                          </div>
                        </el-tooltip>
                        <el-tooltip
                          effect="dark"
                          :content="`完成数${scope.row.finishNumber}`"
                          placement="top-start"
                        >
                          <div class="progress-number customer-tooltip">
                            {{ scope.row.finishNumber }}
                          </div>
                        </el-tooltip>
                      </template>
                    </el-table-column>
                    <el-table-column
                      :show-overflow-tooltip="true"
                      min-width="60"
                      align="center"
                      label="计划时间"
                    >
                      <template slot-scope="scope">
                        <div class="progress-time customer-tooltip">
                          {{ scope.row.begin }}
                        </div>
                        <div class="progress-time customer-tooltip">
                          {{ scope.row.end }}
                        </div>
                      </template>
                    </el-table-column>
                    <el-table-column
                      :show-overflow-tooltip="true"
                      min-width="48"
                      align="center"
                      label="实际时间"
                    >
                      <template slot-scope="scope">
                        <div class="progress-time customer-tooltip">
                          {{ scope.row.finishBegin }}
                        </div>
                        <div class="progress-time customer-tooltip">
                          {{ scope.row.finishEnd }}
                        </div>
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
              </div>
            </div>
            <div class="item qc">
              <div class="block">
                <div class="table-header qc-header">
                  <el-tooltip
                    effect="dark"
                    content="检验项目"
                    placement="top-start"
                  >
                    <div>项目</div>
                  </el-tooltip>
                  <el-tooltip
                    effect="dark"
                    content="检验方式"
                    placement="top-start"
                  >
                    <div>方式</div>
                  </el-tooltip>
                  <el-tooltip
                    effect="dark"
                    content="检验数"
                    placement="top-start"
                  >
                    <div>检验数</div>
                  </el-tooltip>
                  <div>合格</div>
                  <el-tooltip
                    effect="dark"
                    content="合格率"
                    placement="top-start"
                  >
                    <div>合格率</div>
                  </el-tooltip>
                  <el-tooltip
                    effect="dark"
                    content="质检人"
                    placement="top-start"
                  >
                    <div>质检人</div>
                  </el-tooltip>
                </div>
                <div class="table-body">
                  <el-table
                    :data="item.qcViewDtoList"
                    size="small"
                    height="100%"
                    :show-header="false"
                  >
                    <el-table-column
                      prop="qcProject"
                      align="center"
                      :show-overflow-tooltip="true"
                      label="检验项目"
                      min-width="40"
                    />
                    <el-table-column
                      prop="qcType"
                      align="center"
                      :show-overflow-tooltip="true"
                      label="检验方式"
                      min-width="40"
                    />
                    <el-table-column
                      prop="number"
                      :show-overflow-tooltip="true"
                      align="center"
                      label="检验数"
                      min-width="40"
                    />
                    <el-table-column
                      prop="passNumber"
                      align="center"
                      :show-overflow-tooltip="true"
                      label="合格"
                      min-width="40"
                    />
                    <el-table-column
                      prop="passRate"
                      align="center"
                      :show-overflow-tooltip="true"
                      label="合格率"
                      min-width="40"
                    />
                    <el-table-column
                      prop="qcPeople"
                      align="center"
                      label="质检人"
                      :show-overflow-tooltip="true"
                      min-width="40"
                    />
                  </el-table>
                </div>
              </div>
            </div>
            <div class="item equipment-people">
              <div class="block">
                <div class="table-header">
                  <div>设备名称</div>
                  <div>人员</div>
                  <div>状况</div>
                  <div>参数</div>
                </div>
                <div class="table-body">
                  <el-table
                    :data="item.machs"
                    size="small"
                    height="100%"
                    :show-header="false"
                  >
                    <el-table-column
                      prop="name"
                      :show-overflow-tooltip="true"
                      min-width="60"
                      align="center"
                      label="设备名称"
                    />
                    <el-table-column
                      prop="man"
                      :show-overflow-tooltip="true"
                      min-width="60"
                      align="center"
                      label="人员"
                    />
                    <el-table-column
                      prop="state"
                      :show-overflow-tooltip="true"
                      min-width="60"
                      align="center"
                      label="状况"
                    />
                    <el-table-column
                      prop="model"
                      :show-overflow-tooltip="true"
                      min-width="60"
                      align="center"
                      label="参数"
                    />
                  </el-table>
                </div>
              </div>
            </div>
            <div class="item mould">
              <div class="block">
                <div class="table-header table-six">
                  <div>名称</div>
                  <div>编号</div>
                  <div>状态</div>
                </div>
                <div class="table-body">
                  <el-table
                    :data="item.die"
                    size="small"
                    height="100%"
                    :show-header="false"
                    :span-method="mouldSpanMethod"
                  >
                    <el-table-column
                      :show-overflow-tooltip="true"
                      min-width="80"
                      align="center"
                      label="名称"
                    >
                      <template slot-scope="scope">
                        <div v-if="scope.$index % 2 !== 0">
                          <el-image
                            style="width: 100%; height: 1.5rem"
                            :src="scope.row.img"
                            :preview-src-list="[scope.row.img]"
                          />
                        </div>
                        <div v-else class="customer-tooltip">
                          {{ scope.row.dieName }}
                        </div>
                      </template>
                    </el-table-column>
                    <el-table-column
                      align="center"
                      :show-overflow-tooltip="true"
                      min-width="80"
                      prop="code"
                      label="编号"
                    />
                    <el-table-column
                      align="center"
                      :show-overflow-tooltip="true"
                      min-width="80"
                      prop="state"
                      label="状态"
                    />
                  </el-table>
                </div>
              </div>
            </div>
          </div>
        </div>
        <!-- 插页 -->
        <div v-else class="insert">
          <div class="left">
            <div class="part-name">
              <!-- 标题 -->
              <div class="title" />
              <!-- 副标题 -->
              <div class="subtit">
                <div class="name">
                  <div>{{ Number(index) + 1 }}</div>
                  <el-tooltip
                    class="item"
                    effect="dark"
                    :content="item.name"
                    placement="top-start"
                  >
                    <div class="item-name">{{ item.name }}</div>
                  </el-tooltip>
                </div>
                <div class="task">{{ item.productNumber }}</div>
                <div class="block">
                  <div class="strategy">
                    <div class="label">拼版策略：</div>
                    <div>{{ item.pasteupTypeDesc }}</div>
                  </div>
                  <div class="process-num">
                    <div class="label">
                      <span>工艺：</span>
                      <span>{{
                        item.processes ? item.processes.length : 0
                      }}</span>
                    </div>
                    <div class="btns">
                      <el-tooltip
                        :disabled="!tooltipDisabled"
                        effect="light"
                        content="未开始工艺"
                        placement="top-start"
                      >
                        <div class="GRAY">{{ item | filterProsee(0) }}</div>
                      </el-tooltip>
                      <el-tooltip
                        :disabled="!tooltipDisabled"
                        effect="light"
                        content="生产中工艺"
                        placement="top-start"
                      >
                        <div class="ORANGE">{{ item | filterProsee(1) }}</div>
                      </el-tooltip>
                      <el-tooltip
                        :disabled="!tooltipDisabled"
                        effect="light"
                        content="已完成工艺"
                        placement="top-start"
                      >
                        <div class="GREEN">{{ item | filterProsee(2) }}</div>
                      </el-tooltip>
                    </div>
                  </div>
                </div>
              </div>
              <!-- 工艺流程 -->
              <div class="process-block">
                <div class="process">
                  <div
                    v-for="(it, idx) in item.processes"
                    :key="idx"
                    class="item"
                  >
                    <el-tooltip
                      :content="it.name"
                      :disabled="it.nameTooltip"
                      effect="dark"
                      placement="top-start"
                    >
                      <div
                        class="label"
                        :class="setClass(it)"
                        @mouseenter="showTooltip($event, it)"
                      >
                        {{ it.name }}
                      </div>
                    </el-tooltip>
                    <div class="block">
                      <el-tooltip
                        :disabled="it.msgTooltip"
                        :content="it.message"
                        effect="dark"
                        placement="top-start"
                      >
                        <div class="txt" @mouseenter="showTooltip($event, it)">
                          {{ it.message }}
                        </div>
                      </el-tooltip>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="right">
            <div class="item material">
              <div class="title" />
              <div class="block">
                <el-table
                  :data="item.materials"
                  height="100%"
                  size="small"
                  :show-header="false"
                >
                  <el-table-column
                    :show-overflow-tooltip="true"
                    min-width="60"
                    align="center"
                    prop="materialName"
                    label="物料名称"
                  />
                  <el-table-column
                    :show-overflow-tooltip="true"
                    min-width="60"
                    align="center"
                    prop="materialSize"
                    label="规格"
                  />
                  <el-table-column
                    :show-overflow-tooltip="true"
                    min-width="60"
                    align="center"
                    prop="planNumber"
                    label="领料总数"
                  />
                  <el-table-column
                    :show-overflow-tooltip="true"
                    min-width="60"
                    align="center"
                    prop="state"
                    label="状态"
                  />
                </el-table>
              </div>
            </div>
            <div class="item progress">
              <div class="title" />
              <div class="block">
                <el-table
                  class="progress-table"
                  :data="item.processesArr"
                  height="100%"
                  size="small"
                  :show-header="false"
                  :span-method="arraySpanMethod"
                >
                  <el-table-column
                    ref="pro-box"
                    class="pro-box"
                    align="center"
                    label="工序"
                    :show-overflow-tooltip="true"
                    min-width="38"
                  >
                    <template slot-scope="scope">
                      <div v-if="scope.$index % 2 !== 0" class="progress">
                        <el-progress
                          :percentage="scope.row.percentage"
                          color="#2cdc1e"
                          :show-text="false"
                          :stroke-width="4"
                        />
                      </div>
                      <div v-else class="customer-tooltip">
                        {{ scope.row.name }}
                        <p v-show="scope.row.isOut" style="font-size: 12px">
                          (外协)
                        </p>
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column min-width="60" align="center" label="数量">
                    <template slot-scope="scope">
                      <el-tooltip
                        effect="dark"
                        :content="`任务数${scope.row.number}`"
                        placement="top-start"
                      >
                        <div class="progress-number customer-tooltip">
                          {{ scope.row.number }}
                        </div>
                      </el-tooltip>
                      <el-tooltip
                        effect="dark"
                        :content="`完成数${scope.row.finishNumber}`"
                        placement="top-start"
                      >
                        <div class="progress-number customer-tooltip">
                          {{ scope.row.finishNumber }}
                        </div>
                      </el-tooltip>
                    </template>
                  </el-table-column>
                  <el-table-column
                    :show-overflow-tooltip="true"
                    min-width="60"
                    align="center"
                    label="计划时间"
                  >
                    <template slot-scope="scope">
                      <div class="progress-time customer-tooltip">
                        {{ scope.row.begin }}
                      </div>
                      <div class="progress-time customer-tooltip">
                        {{ scope.row.end }}
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column
                    align="center"
                    :show-overflow-tooltip="true"
                    min-width="60"
                    label="实际时间"
                  >
                    <template slot-scope="scope">
                      <div class="progress-time customer-tooltip">
                        {{ scope.row.finishBegin }}
                      </div>
                      <div class="progress-time customer-tooltip">
                        {{ scope.row.finishEnd }}
                      </div>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </div>
            <div class="item qc">
              <div class="title" />
              <div class="block">
                <el-table
                  :data="item.qcViewDtoList"
                  height="100%"
                  size="small"
                  :show-header="false"
                >
                  <el-table-column
                    prop="qcProject"
                    align="center"
                    label="检验项目"
                    :show-overflow-tooltip="true"
                    min-width="46"
                  />
                  <el-table-column
                    prop="qcType"
                    align="center"
                    label="检验方式"
                    :show-overflow-tooltip="true"
                    min-width="46"
                  />
                  <el-table-column
                    :show-overflow-tooltip="true"
                    min-width="46"
                    prop="number"
                    align="center"
                    label="检验数"
                  />
                  <el-table-column
                    prop="passNumber"
                    align="center"
                    :show-overflow-tooltip="true"
                    min-width="46"
                    label="合格"
                  />
                  <el-table-column
                    prop="passRate"
                    align="center"
                    label="合格率"
                    :show-overflow-tooltip="true"
                    min-width="46"
                  />
                  <el-table-column
                    prop="qcPeople"
                    align="center"
                    label="质检人"
                    :show-overflow-tooltip="true"
                    min-width="46"
                  />
                </el-table>
              </div>
            </div>
            <div class="item equipment-people">
              <div class="title" />
              <div class="block">
                <el-table
                  :data="item.machs"
                  size="small"
                  height="100%"
                  :show-header="false"
                >
                  <el-table-column
                    :show-overflow-tooltip="true"
                    min-width="60"
                    prop="name"
                    align="center"
                    label="设备名称"
                  />
                  <el-table-column
                    :show-overflow-tooltip="true"
                    min-width="60"
                    prop="man"
                    align="center"
                    label="人员"
                  />
                  <el-table-column
                    :show-overflow-tooltip="true"
                    min-width="60"
                    prop="state"
                    align="center"
                    label="状况"
                  />
                  <el-table-column
                    :show-overflow-tooltip="true"
                    min-width="60"
                    prop="model"
                    align="center"
                    label="参数"
                  />
                </el-table>
              </div>
            </div>
            <div class="item mould">
              <div class="title" />
              <div class="block">
                <el-table
                  :data="item.die"
                  height="100%"
                  size="small"
                  :show-header="false"
                  :span-method="mouldSpanMethod"
                >
                  <el-table-column
                    :show-overflow-tooltip="true"
                    min-width="80"
                    align="center"
                    label="名称"
                  >
                    <template slot-scope="scope">
                      <div v-if="scope.$index % 2 !== 0">
                        <el-image
                          style="width: 100%; height: 1.5rem"
                          :src="scope.row.img"
                          :preview-src-list="[scope.row.img]"
                        />
                      </div>
                      <div v-else class="customer-tooltip">
                        {{ scope.row.dieName }}
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column
                    :show-overflow-tooltip="true"
                    min-width="80"
                    align="center"
                    prop="code"
                    label="编号"
                  />
                  <el-table-column
                    :show-overflow-tooltip="true"
                    min-width="80"
                    align="center"
                    prop="state"
                    label="状态"
                  />
                </el-table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 普通工单工艺路线 -->
    <div v-show="!mainInfo.isUnion" class="process-route">
      <div class="title">
        <div class="left">产品工艺路线 / 成型工艺</div>
        <div class="right">
          <div class="label">
            <div class="txt">成型工艺：</div>
            <div class="num">
              {{ mainInfo.processes ? mainInfo.processes.length : 0 }}
            </div>
          </div>
          <div class="btns">
            <el-tooltip
              :disabled="!tooltipDisabled"
              effect="light"
              content="未开始工艺"
              placement="top-start"
            >
              <div class="GRAY">
                {{ mainInfo | filterProsee(0.1) }}
              </div>
            </el-tooltip>
            <el-tooltip
              :disabled="!tooltipDisabled"
              effect="light"
              content="生产中工艺"
              placement="top-start"
            >
              <div class="ORANGE">
                {{ mainInfo | filterProsee(1.1) }}
              </div>
            </el-tooltip>
            <el-tooltip
              :disabled="!tooltipDisabled"
              effect="light"
              content="已完成工艺"
              placement="top-start"
            >
              <div class="GREEN">
                {{ mainInfo | filterProsee(2.1) }}
              </div>
            </el-tooltip>
          </div>
        </div>
      </div>
      <div class="main">
        <div class="part">
          <!-- 工艺流程 -->
          <div class="process-block">
            <div class="process">
              <div
                v-for="(item, index) in mainInfo.processes"
                :key="index"
                class="item"
              >
                <el-tooltip
                  :disabled="item.nameTooltip"
                  :content="item.name"
                  effect="dark"
                  placement="top-start"
                >
                  <div
                    class="label"
                    :class="setClass(item)"
                    @mouseenter="showTooltip($event, item)"
                  >
                    {{ item.name }}
                  </div>
                </el-tooltip>
                <div class="block">
                  <el-tooltip
                    :disabled="item.msgTooltip"
                    :content="item.message"
                    effect="dark"
                    placement="top-start"
                  >
                    <div class="txt" @mouseenter="showTooltip($event, item)">
                      {{ item.message }}
                    </div>
                  </el-tooltip>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="right">
          <div class="item material">
            <div class="block">
              <el-table
                :data="mainInfo.materials"
                height="100%"
                size="small"
                :show-header="false"
              >
                <el-table-column
                  :show-overflow-tooltip="true"
                  min-width="60"
                  align="center"
                  prop="materialName"
                  label="物料名称"
                />
                <el-table-column
                  :show-overflow-tooltip="true"
                  min-width="60"
                  align="center"
                  prop="materialSize"
                  label="规格"
                />
                <el-table-column
                  :show-overflow-tooltip="true"
                  min-width="60"
                  align="center"
                  prop="planNumber"
                  label="领料总数"
                />
                <el-table-column
                  :show-overflow-tooltip="true"
                  min-width="60"
                  align="center"
                  prop="state"
                  label="状态"
                />
              </el-table>
            </div>
          </div>
          <div class="item progress">
            <div class="block">
              <el-table
                class="progress-table"
                :data="mainInfo.progressArr"
                height="100%"
                size="small"
                :show-header="false"
                :span-method="arraySpanMethod"
              >
                <el-table-column
                  ref="pro-box"
                  class="pro-box"
                  align="center"
                  label="工序"
                  :show-overflow-tooltip="true"
                  min-width="38"
                >
                  <template slot-scope="scope">
                    <div v-if="scope.$index % 2 !== 0" class="progress">
                      <el-progress
                        :percentage="scope.row.percentage"
                        color="#2cdc1e"
                        :show-text="false"
                        :stroke-width="4"
                      />
                    </div>
                    <div v-else class="customer-tooltip">
                      {{ scope.row.name }}
                      <p v-show="scope.row.isOut" style="font-size: 12px">
                        (外协)
                      </p>
                    </div>
                  </template>
                </el-table-column>

                <el-table-column min-width="60" align="center" label="数量">
                  <template slot-scope="scope">
                    <el-tooltip
                      effect="dark"
                      :content="`任务数${scope.row.number}`"
                      placement="top-start"
                    >
                      <div class="progress-number customer-tooltip">
                        {{ scope.row.number }}
                      </div>
                    </el-tooltip>
                    <el-tooltip
                      effect="dark"
                      :content="`完成数${scope.row.finishNumber}`"
                      placement="top-start"
                    >
                      <div class="progress-number customer-tooltip">
                        {{ scope.row.finishNumber }}
                      </div>
                    </el-tooltip>
                  </template>
                </el-table-column>
                <el-table-column
                  :show-overflow-tooltip="true"
                  min-width="60"
                  align="center"
                  label="计划时间"
                >
                  <template slot-scope="scope">
                    <div class="progress-time customer-tooltip">
                      {{ scope.row.begin }}
                    </div>
                    <div class="progress-time customer-tooltip">
                      {{ scope.row.end }}
                    </div>
                  </template>
                </el-table-column>
                <el-table-column
                  :show-overflow-tooltip="true"
                  min-width="60"
                  align="center"
                  label="实际时间"
                >
                  <template slot-scope="scope">
                    <div class="progress-time customer-tooltip">
                      {{ scope.row.finishBegin }}
                    </div>
                    <div class="progress-time customer-tooltip">
                      {{ scope.row.finishEnd }}
                    </div>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
          <div class="item qc">
            <div class="block">
              <el-table
                size="small"
                :data="mainInfo.formQcViewDtoList || []"
                height="100%"
                :show-header="false"
              >
                <el-table-column
                  prop="qcType"
                  :show-overflow-tooltip="true"
                  min-width="48"
                  align="center"
                  label="检验方式"
                />
                <el-table-column
                  prop="number"
                  :show-overflow-tooltip="true"
                  min-width="48"
                  align="center"
                  label="检验数"
                />
                <el-table-column
                  prop="passNumber"
                  :show-overflow-tooltip="true"
                  min-width="48"
                  align="center"
                  label="合格"
                />
                <el-table-column
                  prop="passRate"
                  :show-overflow-tooltip="true"
                  min-width="48"
                  align="center"
                  label="合格率"
                />
                <el-table-column
                  prop="qcPeople"
                  :show-overflow-tooltip="true"
                  min-width="48"
                  align="center"
                  label="质检人"
                />
              </el-table>
            </div>
          </div>
          <div class="item equipment-people">
            <div class="block">
              <el-table
                :data="mainInfo.formMachs || []"
                height="100%"
                size="small"
                :show-header="false"
              >
                <el-table-column
                  :show-overflow-tooltip="true"
                  min-width="60"
                  prop="name"
                  align="center"
                  label="设备名称"
                />
                <el-table-column
                  prop="man"
                  :show-overflow-tooltip="true"
                  min-width="60"
                  align="center"
                  label="人员"
                />
                <el-table-column
                  prop="state"
                  :show-overflow-tooltip="true"
                  min-width="60"
                  align="center"
                  label="状况"
                />
                <el-table-column
                  prop="model"
                  :show-overflow-tooltip="true"
                  min-width="60"
                  align="center"
                  label="参数"
                />
              </el-table>
            </div>
          </div>
          <div class="item mould">
            <div
              class="block"
              style="
                overflow-y: scroll;
                background-color: #dddddd;
                color: #a29f9f;
              "
            >
              工单备注：{{ mainInfo.workRemark }}
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- 合版工单工艺路线 -->
    <div
      v-for="item in mainInfo.unionProcesses"
      v-show="mainInfo.isUnion"
      :key="item.code"
      class="process-route"
    >
      <div class="title">
        <div class="left">
          {{ item.code }}
        </div>
        <div class="right">
          <div class="label">
            <div class="txt">成型工艺：</div>
            <div class="num">
              {{ item.processes ? item.processes.length : 0 }}
            </div>
          </div>
          <div class="btns">
            <el-tooltip
              :disabled="!tooltipDisabled"
              effect="light"
              content="未开始工艺"
              placement="top-start"
            >
              <div class="GRAY">
                {{ item | filterProsee(0.1) }}
              </div>
            </el-tooltip>
            <el-tooltip
              :disabled="!tooltipDisabled"
              effect="light"
              content="生产中工艺"
              placement="top-start"
            >
              <div class="ORANGE">
                {{ item | filterProsee(1.1) }}
              </div>
            </el-tooltip>
            <el-tooltip
              :disabled="!tooltipDisabled"
              effect="light"
              content="已完成工艺"
              placement="top-start"
            >
              <div class="GREEN">
                {{ item | filterProsee(2.1) }}
              </div>
            </el-tooltip>
          </div>
        </div>
      </div>
      <div class="main">
        <div class="part">
          <!-- 工艺流程 -->
          <div class="process-block">
            <div class="process">
              <div v-for="(it, idx) in item.processes" :key="idx" class="item">
                <el-tooltip
                  :disabled="it.nameTooltip"
                  :content="it.name"
                  effect="dark"
                  placement="top-start"
                >
                  <div
                    class="label"
                    :class="setClass(it)"
                    @mouseenter="showTooltip($event, it)"
                  >
                    {{ it.name }}
                  </div>
                </el-tooltip>
                <div class="block">
                  <el-tooltip
                    :disabled="it.msgTooltip"
                    :content="it.message"
                    effect="dark"
                    placement="top-start"
                  >
                    <div class="txt" @mouseenter="showTooltip($event, it)">
                      {{ it.message }}
                    </div>
                  </el-tooltip>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="right">
          <div class="item material">
            <div class="block">
              <el-table
                :data="item.materials"
                height="100%"
                size="small"
                :show-header="false"
              >
                <el-table-column
                  :show-overflow-tooltip="true"
                  min-width="60"
                  align="center"
                  prop="materialName"
                  label="物料名称"
                />
                <el-table-column
                  :show-overflow-tooltip="true"
                  min-width="60"
                  align="center"
                  prop="materialSize"
                  label="规格"
                />
                <el-table-column
                  :show-overflow-tooltip="true"
                  min-width="60"
                  align="center"
                  prop="planNumber"
                  label="领料总数"
                />
                <el-table-column
                  :show-overflow-tooltip="true"
                  min-width="60"
                  align="center"
                  prop="state"
                  label="状态"
                />
              </el-table>
            </div>
          </div>
          <div class="item progress">
            <div class="block">
              <el-table
                class="progress-table"
                :data="item.progressArr"
                height="100%"
                size="small"
                :show-header="false"
                :span-method="arraySpanMethod"
              >
                <el-table-column
                  ref="pro-box"
                  class="pro-box"
                  align="center"
                  label="工序"
                  :show-overflow-tooltip="true"
                  min-width="38"
                >
                  <template slot-scope="scope">
                    <div v-if="scope.$index % 2 !== 0" class="progress">
                      <el-progress
                        :percentage="scope.row.percentage"
                        color="#2cdc1e"
                        :show-text="false"
                        :stroke-width="4"
                      />
                    </div>
                    <div v-else class="customer-tooltip">
                      {{ scope.row.name }}
                      <p v-show="scope.row.isOut" style="font-size: 12px">
                        (外协)
                      </p>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column min-width="60" align="center" label="数量">
                  <template slot-scope="scope">
                    <el-tooltip
                      effect="dark"
                      :content="`任务数${scope.row.number}`"
                      placement="top-start"
                    >
                      <div class="progress-number customer-tooltip">
                        {{ scope.row.number }}
                      </div>
                    </el-tooltip>
                    <el-tooltip
                      effect="dark"
                      :content="`完成数${scope.row.finishNumber}`"
                      placement="top-start"
                    >
                      <div class="progress-number customer-tooltip">
                        {{ scope.row.finishNumber }}
                      </div>
                    </el-tooltip>
                  </template>
                </el-table-column>
                <el-table-column
                  :show-overflow-tooltip="true"
                  min-width="60"
                  align="center"
                  label="计划时间"
                >
                  <template slot-scope="scope">
                    <div class="progress-time customer-tooltip">
                      {{ scope.row.begin }}
                    </div>
                    <div class="progress-time customer-tooltip">
                      {{ scope.row.end }}
                    </div>
                  </template>
                </el-table-column>
                <el-table-column
                  :show-overflow-tooltip="true"
                  min-width="60"
                  align="center"
                  label="实际时间"
                >
                  <template slot-scope="scope">
                    <div class="progress-time customer-tooltip">
                      {{ scope.row.finishBegin }}
                    </div>
                    <div class="progress-time customer-tooltip">
                      {{ scope.row.finishEnd }}
                    </div>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
          <div class="item qc">
            <div class="block">
              <el-table
                size="small"
                :data="item.qcViewDtoList || []"
                height="100%"
                :show-header="false"
              >
                <el-table-column
                  prop="qcType"
                  :show-overflow-tooltip="true"
                  min-width="48"
                  align="center"
                  label="检验方式"
                />
                <el-table-column
                  prop="number"
                  :show-overflow-tooltip="true"
                  min-width="48"
                  align="center"
                  label="检验数"
                />
                <el-table-column
                  prop="passNumber"
                  :show-overflow-tooltip="true"
                  min-width="48"
                  align="center"
                  label="合格"
                />
                <el-table-column
                  prop="passRate"
                  :show-overflow-tooltip="true"
                  min-width="48"
                  align="center"
                  label="合格率"
                />
                <el-table-column
                  prop="qcPeople"
                  :show-overflow-tooltip="true"
                  min-width="48"
                  align="center"
                  label="质检人"
                />
              </el-table>
            </div>
          </div>
          <div class="item equipment-people">
            <div class="block">
              <el-table
                :data="item.machs || []"
                height="100%"
                size="small"
                :show-header="false"
              >
                <el-table-column
                  :show-overflow-tooltip="true"
                  min-width="60"
                  prop="name"
                  align="center"
                  label="设备名称"
                />
                <el-table-column
                  prop="man"
                  :show-overflow-tooltip="true"
                  min-width="60"
                  align="center"
                  label="人员"
                />
                <el-table-column
                  prop="state"
                  :show-overflow-tooltip="true"
                  min-width="60"
                  align="center"
                  label="状况"
                />
                <el-table-column
                  prop="model"
                  :show-overflow-tooltip="true"
                  min-width="60"
                  align="center"
                  label="参数"
                />
              </el-table>
            </div>
          </div>
          <div class="item mould">
            <div
              class="block"
              style="
                overflow-y: scroll;
                background-color: #dddddd;
                color: #a29f9f;
              "
            >
              工单备注：{{ item.workRemark }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
// 过滤工艺执行状态
function filterProsee(data, state) {
  if (data.processes && data.processes instanceof Array) {
    if (state === 0) {
      return data.processes.filter((item) => item.progressColor === "GRAY")
        .length;
    } else if (state === 1) {
      return data.processes.filter((item) => item.progressColor === "ORANGE")
        .length;
    } else if (state === 2) {
      return data.processes.filter((item) => item.progressColor === "GREEN")
        .length;
    } else if (state === 0.1) {
      return data.processes.filter((item) => item.progressColor === "GRAY")
        .length;
    } else if (state === 1.1) {
      return data.processes.filter((item) => item.progressColor === "ORANGE")
        .length;
    } else {
      return data.processes.filter((item) => item.progressColor === "GREEN")
        .length;
    }
  } else {
    return 0;
  }
}
import request from "@/utils/request";
import { mapState } from "vuex";
import { getInfo, getMaterialState, setEdi } from "@/api/fullview/fullview.js";
import { rateFilter } from "@/utils/parsearr.js";
import Logo from "@/assets/images/fullview.jpg";
import qs from "qs";
export default {
  name: "Fullview",
  filters: {
    rateFilter,
    filterProsee,
  },
  props: {
    id: {
      default: null,
      type: String,
    },
  },
  data() {
    return {
      // 总数据
      mainInfo: {},
      // 部件封面
      parts: [],
      // 总完成率
      percentage: 50,
      headerLogo: Logo,
      // 对接接口数据
      ediGetArr: [],
    };
  },
  computed: {
    ...mapState({
      tooltipDisabled: (state) => state.settings.showTip,
    }),
  },
  mounted() {
    if (this.$route.query.id) {
      this.getInfo(this.$route.query.id);
    }
  },
  created() {
    var deviceWidth;
    setHtmlFontSize();
    this.abutmentEdi();
    if (window.addEventListener) {
      window.addEventListener(
        "resize",
        function () {
          setHtmlFontSize();
        },
        false
      );
    }
    function setHtmlFontSize() {
      // 1920的/100
      deviceWidth = document.documentElement.clientWidth;
      if (deviceWidth < 1677) {
        deviceWidth = 1677;
      }
      document.documentElement.style.fontSize = deviceWidth / 19.2 + "px";
    }
  },
  methods: {
    // 表格动态类名 如果是外协就加背景色
    tableRowClassName({ row, rowIndex }) {
      if (row.isOut) {
        return "isOutActive";
      }
      return "";
    },
    // 对接 erp同步
    abutmentEdi() {
      // setEdi().then((res) => {
      //   if (res.success) {
      //     this.ediGetArr = res.data.content;
      //   }
      // });
    },
    async getInfo(id) {
      const res = await getInfo(id);
      if (res.success) {
        this.mainInfo = res.data.content;
        // 请求每个部件物料的到料情况
        // if (this.ediGetArr.length > 0) {
        //   this.mainInfo.parts.forEach((item) => {
        //     item.materials.forEach((it) => {
        //       // 调用对接接口
        //       this.ediGetArr.forEach((el) => {
        //         // 代表立即调用
        //         if (el.triggerNode === "SELECT") {
        //           const params = {
        //             [el.parameter[0]]: this.mainInfo.code,
        //             [el.parameter[1]]: item.name,
        //             [el.parameter[2]]: it.workMaterialId,
        //           };
        //           request({
        //             url: `${el.url}?${qs.stringify(params, {
        //               indices: false,
        //             })}`,
        //             method: "get",
        //           }).then((res) => {
        //             if (res.success) {
        //               if (res.data.content) {
        //                 it.state = res.data.content;
        //               }
        //             }
        //           });
        //         }
        //       });
        //     });
        //   });
        // }

        // 外面还有一层属于成型工艺的物料 但是没有部件名 所以不传
        // if (this.mainInfo.materials && this.mainInfo.materials.length > 0) {
        //   this.mainInfo.materials.forEach((item) => {
        //     if (this.ediGetArr.length > 0) {
        //       // 调用对接接口
        //       this.ediGetArr.forEach((el) => {
        //         // 代表立即调用
        //         if (el.triggerNode === "SELECT") {
        //           const params = {
        //             [el.parameter[0]]: item.code,
        //             [el.parameter[1]]: null,
        //             [el.parameter[2]]: item.workMaterialId,
        //           };
        //           request({
        //             url: `${el.url}?${qs.stringify(params, {
        //               indices: false,
        //             })}`,
        //             method: "get",
        //           }).then((res) => {
        //             if (res.data.content) {
        //               item.state = res.data.content;
        //             }
        //           });
        //         }
        //       });
        //     }
        //   });
        // }
        // 合版工单成型工艺查询物料状态
        // if (this.mainInfo.isUnion) {
        //   this.mainInfo.unionProcesses.forEach((item) => {
        //     item.materials.forEach(async (it) => {
        //       if (this.ediGetArr.length > 0) {
        //         // 调用对接接口
        //         this.ediGetArr.forEach((el) => {
        //           // 代表立即调用
        //           if (el.triggerNode === "SELECT") {
        //             const params = {
        //               [el.parameter[0]]: item.code,
        //               [el.parameter[1]]: null,
        //               [el.parameter[2]]: item.workMaterialId,
        //             };
        //             request({
        //               url: `${el.url}?${qs.stringify(params, {
        //                 indices: false,
        //               })}`,
        //               method: "get",
        //             }).then((res) => {
        //               if (res.data.content) {
        //                 it.state = res.data.content;
        //               }
        //             });
        //           }
        //         });
        //       }
        //     });
        //   });
        // }
        // 处理刀模数据
        this.mainInfo.parts.forEach((item) => {
          let arr = [];
          if (item.die && item.die instanceof Array) {
            item.die.forEach((it) => {
              if (it) {
                arr = [...arr, ...[it, { img: it.imgPath }]];
              }
            });
            item.die = arr;
          } else {
            item.die = [];
          }
        });
        // 处理部件进度数据
        const parts = this.mainInfo.parts;
        for (let i = 0; i <= parts.length - 1; i++) {
          parts[i].processesArr = [];
          parts[i].progress = JSON.parse(JSON.stringify(parts[i].processes));
          const progress = parts[i].progress;
          if (progress) {
            progress.forEach((item) => {
              for (let j = 0; j <= item.scheduleList.length - 1; j++) {
                if (item.scheduleList[j].name) {
                  item.scheduleList.splice(j + 1, 0, {
                    percentage: item.scheduleList[j].finishRate * 100,
                  });
                }
                if (
                  this.mainInfo.workState !== "SAVED" &&
                  this.mainInfo.workState !== "REVIEWED"
                ) {
                  parts[i].processesArr.push(item.scheduleList[j]);
                  console.log(item.scheduleList[j], "??");
                }
              }
            });
          }
        }
        // 处理合版工单的成型工艺的进度
        if (this.mainInfo.isUnion) {
          const unionProcesses = this.mainInfo.unionProcesses;

          for (let i = 0; i <= unionProcesses.length - 1; i++) {
            unionProcesses[i].progress = JSON.parse(
              JSON.stringify(unionProcesses[i].processes)
            );
            const progress = unionProcesses[i].progress;
            unionProcesses[i].progressArr = [];
            if (progress) {
              progress.forEach((item) => {
                for (let j = 0; j <= item.scheduleList.length - 1; j++) {
                  if (item.scheduleList[j].name) {
                    item.scheduleList.splice(j + 1, 0, {
                      percentage: item.scheduleList[j].finishRate * 100,
                    });
                  }
                  if (
                    this.mainInfo.workState !== "SAVED" &&
                    this.mainInfo.workState !== "REVIEWED"
                  ) {
                    unionProcesses[i].progressArr.push(item.scheduleList[j]);
                  }
                }
              });
            }
          }
        }

        this.mainInfo.progress = JSON.parse(
          JSON.stringify(this.mainInfo.processes)
        );

        const progress = this.mainInfo.progress;
        this.mainInfo.progressArr = [];
        if (progress) {
          progress.forEach((item) => {
            for (let i = 0; i <= item.scheduleList.length - 1; i++) {
              if (item.scheduleList[i].name) {
                item.scheduleList.splice(i + 1, 0, {
                  percentage: item.scheduleList[i].finishRate * 100,
                });
              }
              if (
                this.mainInfo.workState !== "SAVED" &&
                this.mainInfo.workState !== "REVIEWED"
              ) {
                this.mainInfo.progressArr.push(item.scheduleList[i]);
              }
            }
          });
        }
        Object.assign(this.parts, this.mainInfo.parts);
        // 工单增加显示超出字符的开关
        this.parts.forEach((item) => {
          item.processes.forEach((it) => {
            this.$set(it, "nameTooltip", true);
            this.$set(it, "msgTooltip", true);
          });
        });
        // 普通工单工艺路线增加显示超出字符的开关
        if (this.mainInfo.processes) {
          this.mainInfo.processes.forEach((item) => {
            this.$set(item, "nameTooltip", true);
            this.$set(item, "msgTooltip", true);
          });
        }
        // 合版工单工艺路线增加显示超出字符的开关
        if (this.mainInfo.isUnion) {
          this.mainInfo.unionProcesses.forEach((item) => {
            this.$set(item, "nameTooltip", true);
            this.$set(item, "msgTooltip", true);
          });
        }
      }
    },
    arraySpanMethod({ row, column, rowIndex, columnIndex }) {
      if (rowIndex % 2 !== 0) {
        if (columnIndex === 0) {
          return [1, 4];
        } else {
          return [0, 0];
        }
      }
    },
    mouldSpanMethod({ row, column, rowIndex, columnIndex }) {
      if (rowIndex % 2 !== 0) {
        return [1, 3];
      }
    },
    // 显示超出的文字
    showTooltip(e, obj) {
      if (e.target.scrollWidth > e.target.offsetWidth) {
        if (e.target.className.includes("label")) {
          obj.nameTooltip = false;
        } else {
          obj.msgTooltip = false;
        }
      }
    },
    // 工艺名字动态样式
    setClass(it) {
      if (it && it.progressColor) return it.progressColor;
    },
  },
};
</script>
<style>
.isOutActive {
  background-color: #d0e0fd !important;
}
</style>
<style lang="scss" scoped>
::v-deep .el-table__body-wrapper {
  background-color: #dddddd;
}
::v-deep .cell {
  padding: 0 !important;
}
.progress-table {
  ::v-deep td {
    padding: 0 !important;
  }
}
.material,
.qc,
.equipment-people,
.mould {
  ::v-deep .el-table__body tr {
    height: 0.43rem !important;
  }
}
.qc {
  ::v-deep .el-tooltip {
    min-width: 40px !important;
  }
}
::v-deep tbody {
  tr:nth-of-type(odd) {
    background-color: #d5d5d5;
  }
  tr:nth-of-type(even) {
    background-color: #ededed;
  }
}

::v-deep .el-progress-bar__outer {
  background-color: #868686;
}
::v-deep .el-image-viewer__btn {
  color: #fff;
}

.fullview-container {
  overflow-x: scroll;
  min-width: 1677px;
  height: 100%;
  padding: 0.1rem 0.15rem;
  background-color: #ededed;
  font-size: 0.14rem;

  // 头部
  .header {
    font-size: 0.12rem;
    padding-bottom: 0.05rem;
    display: flex;
    height: 0.69rem;
    min-height: 0.64rem;
    justify-content: space-between;
    align-items: center;
    padding-right: 0.04rem;
    padding-left: 0.1rem;
    .logo {
      width: 3.85rem;
      height: 50px;
      background-repeat: no-repeat;
      flex-shrink: 0;
    }
    .right-block {
      .header-right {
        .info {
          display: flex;
          align-items: center;
          padding: 0.02rem 0.15rem;
          border-radius: 0.06rem;
          background-color: #e6e6e6;
          .info-left {
            display: flex;
            align-items: center;
            & > div {
              height: 0.57rem;
              width: 1.5rem;
              padding-top: 0.03rem;
              .our-code {
                margin-bottom: 0.18rem;
              }
              .our-code,
              .customer-code {
                white-space: nowrap;
                text-overflow: ellipsis;
                overflow: hidden;
              }
              .customer-code {
                font-family: ArialMT;
                font-size: 0.12rem;
                font-weight: normal;
                font-stretch: normal;
                letter-spacing: 0px;
                color: #4a4a4a;
              }
            }

            div:last-child {
              flex: 1;
              padding-top: 0.03rem;
              .customer {
                font-size: 0.3rem;
                font-weight: bold;
              }
            }
          }
          .info-center {
            margin: 0 0.2rem;
            display: flex;
            justify-content: space-between;
            .time {
              margin-right: 0.2rem;
              & > div {
                padding: 0.05rem 0.1rem;
                display: flex;
                border: 0.01rem solid #cacaca;
                background-color: #fff;
                border-radius: 0.08rem;
                div:first-child {
                  margin-right: 0.1rem;
                }
              }
              .receive-time {
                margin-bottom: 0.04rem;
              }
            }
            .number {
              display: flex;
              flex-direction: column;
              justify-content: center;
              align-items: center;
              div:first-child {
                font-size: 0.3rem;
                font-weight: bold;
              }
            }
          }
          .info-right {
            display: flex;
            align-items: center;
            .part-salesman {
              display: flex;
              flex-direction: column;
              justify-content: center;
              margin-right: 0.15rem;
              .part {
                margin-bottom: 0.04rem;
              }
              .part,
              .salesman {
                padding: 0.02rem;
                display: flex;
                align-items: center;
                background-color: #fff;
                border-radius: 0.06rem;
                div:first-child {
                  padding-left: 0.02rem;
                }
                div:last-child {
                  width: 0.5rem;
                  padding: 0.03rem 0;
                  margin-left: 0.02rem;
                  text-align: center;
                  background-color: #bebebe;
                  color: #fff;
                  border-radius: 0.06rem;
                  white-space: nowrap;
                  text-overflow: ellipsis;
                  overflow: hidden;
                }
              }
            }
            .progress {
              width: 0.64rem;
              height: 0.64rem;
              margin-top: 0.04rem;
              ::v-deep .el-progress {
                width: 100% !important;
                height: 100% !important;
                .el-progress-circle {
                  width: 100% !important;
                  height: 100% !important;
                }
              }
              ::v-deep .el-progress-circle__track {
                stroke: #ffffff;
              }
              ::v-deep .el-progress__text {
                font-size: 0.14rem !important;
              }
            }
          }
        }
      }
    }
  }
  // 标签栏
  .tab {
    display: flex;
    height: 0.3rem;
    align-items: center;
    padding-right: 0.04rem;
    .tab-left {
      flex: 6;
      margin-right: 0.05rem;
    }
    .tab-right {
      flex: 18;
      display: flex;
      .item {
        flex: 1;
        margin-right: 0.05rem;
      }
    }

    .item {
      display: flex;
      padding: 0.04rem 0.06rem;
      background-color: #537abf;
      color: #fff;
      border-radius: 0.08rem;
      & > div {
        padding: 0.02rem 0.15rem;
        border: 0.01rem solid #174a9e;
        font-size: 0.14rem;
        border-radius: 0.12rem;
      }
    }
    .item:last-child {
      margin: 0;
    }
  }
  // 部件
  .parts {
    height: calc(100vh - 3.4rem);
    overflow: scroll;
    overflow-x: hidden;
    min-height: 2.55rem;
    position: relative;
    &::-webkit-scrollbar {
      width: 0.04rem;
      background-color: #ededed;
    }
    &::-webkit-scrollbar-thumb {
      background-color: #a9a9a9;
    }
    &.isunion {
      height: calc(100vh - 5.5rem);
    }
    // 封面
    .cover {
      display: flex;
      align-items: center;
      margin-top: 0.04rem;
      color: #fff;
      .cover-left {
        flex: 6;
        flex-shrink: 0;
        margin-right: 0.05rem;
        padding-bottom: 0.03rem;
        .part-name {
          background-color: #c6c6c6;
          border-radius: 0.05rem;
          .title {
            display: flex;
            align-items: center;
            padding: 0.1rem 0;
            border-bottom: 0.02rem solid #808080;
            background-color: #9f9f9f;
            .name {
              flex: 4;
              text-align: center;
            }
            .task {
              font-weight: bold;
              flex: 2;
              text-align: center;
            }
            .block {
              flex: 4;
            }
          }
          .subtit {
            display: flex;
            align-items: center;
            color: #646464;
            .name {
              flex: 4;
              display: flex;
              align-items: center;
              font-weight: bold;
              div:first-child {
                width: 0.2rem;
                height: 0.2rem;
                padding: 0.02rem 0.05rem;
                margin-left: 0.1rem;
                border-radius: 0.05rem;
                background-color: #666666;
                color: #fff;
              }
              div:last-child {
                width: 1.5rem;
                white-space: nowrap;
                text-overflow: ellipsis;
                overflow: hidden;
                font-size: 0.18rem;
                padding-left: 0.4rem;
              }
            }
            .task {
              font-size: 0.16rem;
              flex: 2;
              font-weight: bold;
              text-align: center;
            }

            .block {
              flex: 4;
              padding: 0.02rem 0.1rem 0 0;
              .strategy {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding-left: 0.2rem;
                font-size: 0.14rem;
              }
              .process-num {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding-left: 0.2rem;
                .label {
                  margin-right: 0.1rem;
                  span:first-child {
                    font-weight: bold;
                  }
                  span:last-child {
                    font-size: 0.14rem;
                  }
                }
                .btns {
                  display: flex;
                  width: 0.6rem;
                  div {
                    color: #fff;
                    padding: 0.01rem 0.05rem;
                    margin-right: 0.02rem;
                    font-size: 0.14rem;
                    border-radius: 0.05rem;
                  }
                }
              }
            }
          }
          .process-block {
            padding: 0.05rem 0.1rem;
            .process {
              height: 1.63rem;
              overflow-y: scroll;
              background-color: #fff;
              .item {
                position: relative;
                display: flex;
                padding: 0.08rem 0.15rem;
                .label {
                  width: 0.86rem;
                  height: 0.22rem;
                  text-align: center;
                  line-height: 0.22rem;
                  white-space: nowrap;
                  text-overflow: ellipsis;
                  overflow: hidden;
                  margin-right: 0.15rem;
                  border-radius: 0.05rem;
                }
                .block {
                  position: relative;
                  flex: 1;
                  .txt {
                    position: absolute;
                    width: 100%;
                    min-height: 0.22rem;
                    white-space: nowrap;
                    text-overflow: ellipsis;
                    overflow: hidden;
                    padding-bottom: 0.1rem;
                    border-bottom: 0.01rem solid #e6e6e6;
                    color: #a7a7a7;
                  }
                }

                &::before {
                  content: "+";
                  position: absolute;
                  bottom: -0.12rem;
                  left: 0.52rem;
                  color: #888a89;
                  font-size: 0.2rem;
                  font-weight: bold;
                }
              }

              .item:nth-child(n + 2) {
                &::before {
                  content: "▼";
                  font-size: 0.15rem;
                  bottom: -0.08rem;
                }
              }
              .item:last-child {
                &::before {
                  content: none;
                }
              }
            }
          }
        }
      }
      .cover-right {
        flex: 18;
        display: flex;
        height: 2.5rem;
        .item {
          width: 20%;
          position: relative;
          height: 100%;
          margin-right: 0.05rem;
          .block {
            position: absolute;
            height: 100%;
            width: 100%;

            .table-header {
              display: flex;
              align-items: center;
              height: 0.38rem;
              background-image: linear-gradient(#9f9f9f, #9f9f9f),
                linear-gradient(#ffffff, #ffffff);
              background-blend-mode: normal, normal;
              box-shadow: 0px 1px 0px 0px #626262;
              div:first-child {
                flex: none;
                width: 57px;
                flex-shrink: 0;
              }
              &.qc-header {
                div:first-child {
                  flex: 1;
                  flex-shrink: 0;
                }
              }
              &.progress-header {
                div:first-child {
                  max-width: 54px;
                  flex: 1;
                  flex-shrink: 1;
                }
                .plan-time {
                  min-width: 72px;
                }
              }
              div {
                flex: 1;
                word-break: keep-all;
                text-align: center;
                white-space: nowrap;
                text-overflow: ellipsis;
                overflow: hidden;
                font-family: SimSun;
                font-size: 0.12rem;
                font-weight: bold;
                font-stretch: normal;
                letter-spacing: 0px;
                color: #f3f3f3;
              }
            }
            .table-six {
              div {
                width: 33% !important;
              }
            }
            .table-body {
              height: 2.12rem;
            }
          }
        }
      }
      .item:last-child {
        margin: 0;
      }
    }
    // 插页
    .insert {
      display: flex;
      align-items: center;
      color: #fff;
      .left {
        flex: 6;
        margin-right: 0.05rem;
        .part-name {
          padding-bottom: 0.05rem;
          .title {
            height: 0.1rem;
            margin-bottom: 0.04rem;
            background-color: #aaaaaa;
          }
          .subtit {
            display: flex;
            align-items: center;
            color: #646464;
            background-color: #c6c6c6;
            .name {
              flex: 4;
              display: flex;
              align-items: center;
              font-weight: bold;
              div:first-child {
                width: 0.2rem;
                height: 0.2rem;
                padding: 0.02rem 0.05rem;
                margin-left: 0.1rem;
                border-radius: 0.05rem;
                background-color: #666666;
                color: #fff;
              }
              div:last-child {
                width: 1.5rem;
                white-space: nowrap;
                text-overflow: ellipsis;
                overflow: hidden;
                font-size: 0.18rem;
                padding-left: 0.4rem;
              }
            }
            .task {
              font-size: 0.16rem;
              flex: 2;
              text-align: center;
              font-weight: bold;
            }

            .block {
              flex: 4;
              display: flex;
              padding: 0.02rem 0.1rem 0 0;
              flex-direction: column;
              align-items: flex-end;
              .strategy {
                width: 100%;
                display: flex;
                align-items: center;
                justify-content: space-between;
                font-size: 0.14rem;
                margin-bottom: 0.02rem;
                padding-left: 0.2rem;
                text-align: center;
              }
              .process-num {
                width: 100%;
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding-left: 0.2rem;
                .label {
                  margin-right: 0.1rem;
                  span:first-child {
                    font-weight: bold;
                  }
                  span:last-child {
                    font-size: 0.14rem;
                  }
                }
                .btns {
                  display: flex;
                  width: 0.6rem;
                  color: #fff;
                  div {
                    padding: 0.02rem 0.05rem;
                    margin-right: 0.02rem;
                    font-size: 0.14rem;
                    border-radius: 0.05rem;
                  }
                }
              }
            }
          }
          .process-block {
            background-color: #c6c6c6;
            padding: 0.05rem 0.1rem;
            border-bottom-left-radius: 0.05rem;
            border-bottom-right-radius: 0.05rem;
            .process {
              height: 1.63rem;
              background-color: #fff;
              overflow: scroll;
              .item {
                display: flex;
                padding: 0.08rem 0.15rem;
                position: relative;
                .label {
                  width: 0.86rem;
                  height: 0.22rem;
                  text-align: center;
                  line-height: 0.22rem;
                  white-space: nowrap;
                  text-overflow: ellipsis;
                  overflow: hidden;
                  margin-right: 0.15rem;
                  border-radius: 0.05rem;
                }
                .block {
                  flex: 1;
                  position: relative;
                  .txt {
                    position: absolute;
                    width: 100%;
                    min-height: 0.22rem;
                    white-space: nowrap;
                    text-overflow: ellipsis;
                    overflow: hidden;
                    padding-bottom: 0.1rem;
                    border-bottom: 0.01rem solid #e6e6e6;
                    color: #a7a7a7;
                  }
                }

                &::before {
                  content: "+";
                  position: absolute;
                  bottom: -0.12rem;
                  left: 0.52rem;
                  color: #888a89;
                  font-size: 0.2rem;
                  font-weight: bold;
                }
              }
              .item:nth-child(n + 2) {
                &::before {
                  content: "▼";
                  font-size: 0.15rem;
                  bottom: -0.08rem;
                }
              }
              .item:last-child {
                &::before {
                  content: none;
                }
              }
            }
          }
        }
      }
      .right {
        flex: 18;
        display: flex;
        .item {
          width: 20%;
          height: 2.32rem;
          position: relative;
          margin-right: 0.05rem;
          .title {
            height: 0.1rem;
            background-color: #a9a9a9;
            width: 100%;
          }
          .block {
            position: absolute;
            height: calc(100% - 0.1rem);
            width: 100%;
          }
        }
        .item:last-child {
          margin: 0;
        }
      }
    }
  }

  // 工艺路线
  .process-route {
    height: 2.08rem;
    padding-right: 0.04rem;
    .title {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 0.3rem;
      background-color: #aaaaaa;
      border-radius: 0.02rem;
      color: #fff;
      box-shadow: 0.01rem 0.01rem 0.02rem black;
      font-size: 0.14rem;
      .left {
        margin-left: 0.1rem;
      }
      .right {
        display: flex;
        align-items: center;
        font-size: 0.12rem;
        .label {
          display: flex;
          align-items: center;
          margin-right: 0.1rem;
          .txt,
          .num {
            font-size: 0.14rem;
          }
        }
        .btns {
          display: flex;
          align-items: center;

          div {
            flex: 1;
            align-items: center;
            color: #fff;
            padding: 0.02rem 0.05rem;
            margin-right: 0.02rem;
            font-size: 0.14rem;
            border-radius: 0.05rem;
          }
        }
      }
    }
    .main {
      display: flex;
      .part {
        flex: 6;
        margin-right: 0.05rem;
        margin-top: 0.05rem;
        .process-block {
          padding: 0.05rem 0.1rem;
          background-color: #dddddd;
          border-bottom-left-radius: 0.05rem;
          border-bottom-right-radius: 0.05rem;
          .process {
            height: 1.63rem;
            overflow-y: scroll;
            background-color: #fff;
            .item {
              position: relative;
              display: flex;
              padding: 0.08rem 0.15rem;
              .label {
                width: 0.86rem;
                height: 0.22rem;
                text-align: center;
                line-height: 0.22rem;
                white-space: nowrap;
                text-overflow: ellipsis;
                overflow: hidden;
                margin-right: 0.15rem;
                border-radius: 0.05rem;
                color: #fff;
              }
              .block {
                flex: 1;
                position: relative;
                .txt {
                  position: absolute;
                  width: 100%;
                  min-height: 0.22rem;
                  white-space: nowrap;
                  text-overflow: ellipsis;
                  overflow: hidden;
                  padding-bottom: 0.1rem;
                  border-bottom: 0.01rem solid #e6e6e6;
                  color: #a7a7a7;
                }
              }

              &::before {
                content: "+";
                position: absolute;
                bottom: -0.12rem;
                left: 0.52rem;
                color: #888a89;
                font-size: 0.2rem;
                font-weight: bold;
              }
            }
            .item:nth-child(n + 2) {
              &::before {
                content: "▼";
                font-size: 0.15rem;
                bottom: -0.08rem;
              }
            }
            .item:last-child {
              &::before {
                content: none;
              }
            }
          }
        }
      }
      .right {
        flex: 18;
        display: flex;
        .item {
          flex: 1;
          height: 1.73rem;
          position: relative;
          margin-right: 0.05rem;
          padding-top: 0.05rem;
          .block {
            position: absolute;
            width: 100%;
            height: 100%;
            .el-table {
              border-bottom-left-radius: 0.05rem;
              border-bottom-right-radius: 0.05rem;
            }
          }
        }
        .item:last-child {
          margin: 0;
        }
      }
    }
  }

  //进度数量 百分比
  .progress-percent,
  .progress-number {
    font-weight: bold;
    font-size: 0.16rem;
    line-height: 1.2;
  }
  // 进度时间
  .progress-time {
    line-height: 1.5;
  }
  // 文字溢出隐藏
  .customer-tooltip {
    width: 100%;
    word-break: keep-all;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
  }
}
::v-deep .el-icon-circle-close {
  color: #ffffff;
}

// 进度颜色
.GRAY {
  background-color: #7a7374;
}
.RED {
  background-color: #f53b57;
}
.YELLOW {
  background-color: yellow;
}
.GREEN {
  background-color: #05c46b;
}
.BLUE {
  background-color: #4181ec;
}
.ORANGE {
  background-color: #fa7f00;
}
</style>
